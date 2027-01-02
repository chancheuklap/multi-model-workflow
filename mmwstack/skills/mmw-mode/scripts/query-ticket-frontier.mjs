#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { githubReader } from "./ticket-frontier-github.mjs";
import { issueUrl, queryFrontier } from "./ticket-frontier.mjs";

const help = `Usage:
  node query-ticket-frontier.mjs <ticket-url> [--base <assigned-branch>]
  node query-ticket-frontier.mjs [--github] [--previous FILE] [--save FILE] < request.json

Pass a GitHub issue URL to read its current queue state, linked PRs and prerequisites.
Supply --base for a code ticket when the assigned branch is absent from GitHub.
The URL query uses read-only GitHub calls. Confirm the operator grant and native assignment state before acting.

Standard output contains JSON { changes: [{ ticket, status, action, reasons, owner?, pr? }] }.
Each reason has code, ticket and optional reference. The URL query adds actionable messages.

Run node "<mmw-mode-dir>/scripts/query-ticket-frontier.mjs" --github < request.json for the GitHub adapter.
For a project PR, apply the project PR opening rule in Opening a PR for visible issue references and confirm any ticket number named by the head branch. For standalone PRs without a forge link, use a matching Refs or Closes line.
When using native tools, omit --github and supply the equivalent facts below.

JSON request:
- tickets maps GitHub issue URLs to {kind, authorized, base?, repository?, reserved?, deployment?, watchRequired?}. Kinds are code, read-only, and human. For code, supply the assigned base. Supply repository only if delivery is assigned to a different repository from the issue. Include known prerequisite kinds and bases even when authorized is false. Resolve unclassified prerequisites using the original tickets.
- assignments maps issue URLs to observed native owner IDs. verification maps delivery PR URLs to settled {verdict, head, mergeCommit} taken from the independent verdict and confirmed merge record. A GitHub issue with a read-only Owner, recorded Result and completed closure supplies read-only completion. For human or explicitly verified read-only outcomes use completions[issueUrl] = true after confirming that the recorded Result satisfies the prerequisite. Resolve disputed completion before admitting dependents.
- Supply facts[issueUrl] when native tools have already read {state, labels, blockers, pulls, result, readOnlyCompleted?, kind?, delivery?}. Use GitHub-style issue states. Include only PRs linked by the forge or confirmed by the corresponding body and branch checks above. blockers and pulls each carry {items, complete}. Blocker items are full issue URLs. PR items carry {url, state, base, head, mergeCommit?} with PR states OPEN, CLOSED, or MERGED. result signals that a completed Result is recorded. For repairs or required deployments, include the exact structured landing Result as delivery in the issue facts. Set complete only after checking every page. Supply onBase[prUrl] only when Git or the forge confirms whether that exact merge commit is on the assigned trunk. Omit unknowns.
- Set result: true when the issue contains a completed Result. Set readOnlyCompleted: true only after confirming a read-only Owner, Result and closure as completed. Supply kind: "read-only" in the facts when the source confirms that Owner and the prerequisite has no scope entry.
A named deployment needs deploymentSuccess and deploymentEvidence on the matching structured landing Result.
Issue and PR map keys match regardless of owner or repository capitalization.
- Use mode: "reconcile" for initial discovery, pickup, authorization changes, or gaps. Use mode: "known", ticket: "<issue URL>" for one authorized ticket. Use mode: "event", event: {id, tickets, serial?, gap?} for routine changes. Include affected issue URLs when PR, branch, proof or assignment facts change. Supply serial only if the source guarantees a per-ticket monotonic order. Use stale for additional issue URLs whose old facts are invalid. A trunk rewrite invalidates the affected merge evidence and triggers recomputation of its direct dependents.

Use --save <scratch snapshot> and --previous <scratch snapshot> for repeated calls if the host can retain an optional disposable snapshot. Rebuild it from existing records on pickup or a gap. With native tools, retain the same facts and invalidate only those affected by a routine event.`;

const messages = {
  "missing-issue": "Read the issue and confirm access with GitHub before using this result.",
  "incomplete-blockers": "Read every page of the ticket's GitHub Blocked by list.",
  "missing-assignment-kind": "Confirm whether this ticket requires code, read-only work or a human result.",
  "merged-issue-open": "Reconcile the merged PR, save the Result and confirm the ticket is closed.",
  "prerequisite-open": "Complete and close this prerequisite before advancing the dependent ticket.",
  "missing-assigned-base": "Confirm the assigned branch. Pass --base for the ticket being queried.",
  "incomplete-pull-requests": "Confirm all linked PRs and their ticket references.",
  undelivered: "Confirm a merged delivery PR for this prerequisite.",
  "wrong-base": "Confirm a delivery PR merged into the assigned repository and branch.",
  "missing-merge-verification": "Confirm the independent verdict for the delivered head and the recorded merge commit.",
  "missing-recorded-result": "Recover or confirm the ticket Result using the original completion requirements.",
  "unconfirmed-result": "Resolve the unreadable or conflicting Result records on this issue.",
  "merge-outside-trunk": "Reconcile the merge commit that GitHub reports outside the assigned branch.",
  "missing-git-evidence": "Confirm that the exact merge commit is on the assigned branch.",
  "deployment-requirement-unknown": "Confirm which deployment or post-merge watch is required for this merge commit.",
  "required-watch-pending": "Confirm that the required watch passed for the referenced PR and merge commit.",
  "deployment-pending": ({ deployment }) => `Confirm successful workflow "${deployment}" for the referenced PR and merge commit.`,
  reserved: "Get the required operator decision or human result before assigning this ticket.",
  "incomplete-labels": "Confirm the issue type, queue and pause labels in GitHub.",
  "not-ready": "Confirm the ticket type and reconcile its queue labels with the current authorization.",
  "dependency-cycle": "Resolve the cycle in the GitHub Blocked by links before dispatching affected work.",
  "conflicting-pull-requests": "Reconcile the open PRs and confirm the delivery PR on the assigned branch.",
};

function detailReason(reason, facts) {
  const labels = facts[reason.ticket]?.labels;
  const message = reason.code === "not-ready" && labels?.includes("execution-paused")
    ? "Wait for the operator to lift the execution pause."
    : messages[reason.code];
  return { ...reason, message: typeof message === "function" ? message(reason) : message };
}

async function queryTicket(url, base) {
  if (!issueUrl.test(url)) throw new Error("Expected a GitHub issue URL. Run --help for the supported inputs.");
  const ticket = url.toLowerCase();
  const reader = githubReader();
  const facts = await reader.issues([ticket]);
  const issue = facts[ticket];
  const assignedBase = base ?? issue?.assignment?.base ?? issue?.delivery?.target;
  const kind = issue?.assignment?.kind ?? issue?.kind ?? "code";
  const reserved = !issue?.labels?.includes("execution-paused")
    && issue?.labels?.some(label => ["ready-for-human", "needs-triage", "operator-reserved"].includes(label));
  const { report, snapshot } = await queryFrontier({
    mode: "known", ticket, facts,
    tickets: { [ticket]: { kind, base: assignedBase, authorized: true, reserved } },
    ...(issue?.assignment && { assignments: { [ticket]: issue.assignment.owner } }),
  }, reader);
  const [row] = report.changes;
  row.reasons = row.reasons.map(reason => detailReason(reason, snapshot.facts));
  if (row.status === "eligible" && issue?.handoffUnconfirmed) {
    row.status = "waiting";
    row.action = "reconcile-assignment-history";
    row.reasons = [{ code: "unconfirmed-handoff", ticket,
      message: "Resolve the retained Handoff and confirm the existing assignment with the native host." }];
  }
  if (row.status === "assigned") row.message = "Confirm the retained assignment's actual start or release with the native host.";
  if (row.status === "eligible") row.message = "Confirm current authorization and native capacity before dispatch.";
  return report;
}

try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    base: { type: "string" },
    github: { type: "boolean" },
    previous: { type: "string" },
    save: { type: "string" },
    help: { type: "boolean" },
  } });
  if (values.help) {
    console.log(help);
  } else if (positionals.length) {
    if (positionals.length !== 1 || values.previous || values.save || (values.base !== undefined && !values.base.trim())) {
      throw new Error("Supply one ticket URL and an optional --base. Use --previous and --save with the JSON request.");
    }
    console.log(JSON.stringify(await queryTicket(positionals[0], values.base)));
  } else {
    if (values.base !== undefined) throw new Error("Use --base with a ticket URL. For JSON, supply tickets[issueUrl].base.");
    const request = JSON.parse(readFileSync(0, "utf8"));
    if (values.previous) request.previous = JSON.parse(readFileSync(values.previous, "utf8"));
    const { report, snapshot } = await queryFrontier(request, values.github ? githubReader() : undefined);
    if (values.save) writeFileSync(values.save, JSON.stringify(snapshot), { mode: 0o600 });
    console.log(JSON.stringify(report));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
