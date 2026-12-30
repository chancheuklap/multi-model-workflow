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

JSON request:
  tickets[issueUrl]        {kind: "code"|"read-only"|"human", authorized, base?, repository?, reserved?, deployment?, watchRequired?}
  facts[issueUrl]          {state: "OPEN"|"CLOSED", labels, blockers, pulls, result, readOnlyCompleted?, kind?, delivery?}
  blockers, pulls          {items, complete}. Blockers hold issue URLs. Pulls hold {url, state, base, head, mergeCommit?}.
  verification[prUrl]     {verdict, head, mergeCommit}. For REPAIRED use the structured landing Result in facts.delivery.
  onBase[prUrl]            true or false only from confirmed Git evidence for that exact merge and branch.
  assignments[issueUrl]   observed native owner ID.
  completions[issueUrl]   true for a recorded and explicitly confirmed human or read-only Result.
  mode                     reconcile (default), known (requires ticket), or event (requires event: {id, tickets, serial?, gap?}).
  stale, previous          issue URLs to refresh and optional prior disposable snapshot.

Set result to true for a completed Result. Set readOnlyCompleted only with a read-only Owner, Result and completed closure.
A named deployment needs deploymentSuccess and deploymentEvidence on the matching structured landing Result.
Include prerequisite descriptions with authorized: false. Set complete only after reading all pages. Omit unknown facts.
--github fills missing JSON facts using read-only GitHub calls. --previous and --save read or write a disposable local snapshot.
Use reconcile after a gap or change to authorization. Use serial only when the event source guarantees per-ticket order.`;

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
