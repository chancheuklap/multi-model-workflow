#!/usr/bin/env node
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { planAdmission } from "../../host-dispatch/scripts/admission.mjs";
import { githubReader, readinessBlocker } from "./ticket-frontier-github.mjs";
import { issueUrl, queryFrontier } from "./ticket-frontier.mjs";
import { commandLiterals, headingsIn, readOriginals } from "./select-spec.mjs";
import { verificationDecision } from "./verification-limits.mjs";
import {
  comments, directDependents, gh, issuePRs, issueRecord, linked, note, oid, readIssue, readPR, ref, retainedHandoff, run, saveIssueRecord, transientLabels,
} from "./delivery-github.mjs";
import {
  checkedHead, checkOwnerWorkspace, checkToolBlocker, exportCheckEvidence, git, gitDir, independentWorkspace, obtainCommit, ownerWorkspace, packRoot, primaryWorktree,
  projectCommand, resource, submissionTarget, verifierChecks,
} from "./delivery-workspace.mjs";

const help = `Usage: node autopilot.mjs <operation>

Coordinator
  status <pr-url> [--ticket <ticket-url> | --source <standalone-issue-url>]
    Read-only pickup. Returns assignment, verification, held work and unfinished operations.
    For a native or summary merge supply --base <target> --prepared-target <sha> --head <sha>
    and --expected-tree <sha> for a checked summary. Check native starts and release separately.
  next <ticket-url> [...] --authorize [--base <code-target>] [--slots <available>] [--can-finish <native-task>] [--confirmed-human <prerequisite-url>] [--workspace <assigned-writer-path>]
    Use one target per batch. --branch <branch> or --workspace applies to one ticket.
    Project repair: --review <link> --reviewed-revision <sha> --finding <reference> [--finding <reference> ...]
  receive <pr-url> --ticket <ticket-url> --owner <native-task> --authorize [--slots <available>] [--check-record <path>]
    next and receive: --needed yields to outstanding work. --never-started <task> allows one retry
      only with native proof of non-start and no future start. --reserved withholds authorization.
    Record failure: --verifier <native-task> --publication <comment-url>
    After assessing a recorded failure: --repair
  receive <pr-url> --source <original-issue-url> --authorize [--confirmed-new]    (standalone)
  land <pr-url> --ticket <ticket-url> --authorize --verifier <native-task> --publication <comment-url> [--queue <authorized-parent-url> | --next <ticket-url> ...]
    Owner repair: replace --verifier and --publication with --owner <native-task> --resolution <comment-url>
    Recovery: --confirmed-unmerged only after outstanding writes settled without merging.
    Release: --release requests the native action. --released <owner> records confirmed release.
    Gate dependents: --require-watch or --require-deployment <workflow-name>
    Refresh target: --prepared-target <sha> --merge-evidence <url> [--carry-verdict --workspace <writer-path>]
  land <pr-url> --authorize --verifier <native-task> --publication <comment-url>    (standalone)

A launch is a reservation. Dispatch the returned spawn or brief once through the native host.
next lists reservations in launches, completed tickets in complete, holds in blocked and
capacity waits in waiting. Reconcile Handoffs and native starts on missing or partial replies.
On target-changed assess the supplied comparison and give the writer the refresh evidence.
Use the actual native sender for a publication. status reports outstanding work, never a new grant.
receive can return waiting-for-readiness, reconcile-verification-history, a launch or repair action.
A capacity or wait-for-progress response needs a native event. idle grants no work.

PR owner
  start <ticket-url> --assignment <task> [--workspace <absolute-path>] [--pickup]
  comment-pass <ticket-url> --assignment <task> --workspace <absolute-path>
  submit <ticket-url> --assignment <task> [--workspace <absolute-path>] [--message <commit-message>] [--title <pr-title> --body-file <pr-body>] [--draft] [--resolves <failure-or-review-link>]
    Export check proof: --export-evidence <new-private-absolute-file> (no upload).
    Refresh: --prepared-target <sha> --merge-evidence <url>

PR verifier
  inspect <pr-url> --assignment <task> [--check-record <path>] [--ticket <ticket-url>] [--workspace <new-absolute-path>]
  checks <pr-url> --assignment <task> --workspace <inspected-path> [--evidence <local-bundle>]
  verdict <pr-url> --assignment <task> --workspace <inspected-path> --head <inspected-sha> --outcome <PASS|PASS+NOTES|FAIL> --body-file <evidence>

Only completed passing checks permit a scripted pass. Zero selected checks prove no behavior.
If scripts/check is absent from both revisions, use native proof and direct publication.
An incomplete or failed required check holds delivery. Share private bundles only via authorized storage.
Use --environment local|cloud and --home <absolute-path> when the active host requires them.
Cloud uses the task repository. If calling from elsewhere, supply --project <absolute-project-path>.
Local --host codex|agy|native selects the active native route.
See the active playbook for native-only launches, operator authorization and exceptions.`;

const reader = githubReader();
const task = (role, number) => `${role}_${number}_${randomUUID().slice(0, 8)}`;
const assign = (issue, value) => saveIssueRecord(issue, "Handoff", value, value.pr);
const claimOf = issue => issueRecord(issue, "Handoff");
const paused = issue => issue?.labels?.some(label => label.name === "execution-paused");
const reserved = issue => issue?.labels?.some(label => ["ready-for-human", "needs-triage", "operator-reserved"].includes(label.name));
const use = (condition, message) => {
  if (!condition) throw new Error(message);
};
const shellCommand = (args) => args.map(arg => `'${arg.replaceAll("'", "'\\''")}'`).join(" ");

function operationCommand(operation, url, { environment, home, host, project }, args, ...extras) {
  return shellCommand(["node", resource("./autopilot.mjs"), operation, url, ...args,
    "--environment", environment, ...(home ? ["--home", home] : []), ...(host ? ["--host", host] : []), ...(project ? ["--project", project] : []), ...extras]);
}

function roleCommand(operation, url, assignment, options, ...args) {
  return operationCommand(operation, url, options, ["--assignment", assignment],
    ...(options.workspace ? ["--workspace", options.workspace] : []), ...args);
}

function authorized(options, issue) {
  use(options.authorize && !options.reserved, "This mutation requires the coordinator's current authorization.");
  use(!paused(issue), "Issue execution is paused.");
  use(!reserved(issue), "The issue is reserved for the operator.");
}

function launch(role, name, brief, options) {
  const cloud = options.environment === "cloud";
  const adapter = cloud ? resource("../../host-dispatch/scripts/prepare.mjs")
    : join(options.home ?? packRoot, "scripts/codex-delegate");
  const action = { action: "launch", status: "reserved", role, task: name };
  if (!cloud && options.host && options.host !== "codex") return { ...action, host: options.host, brief };
  if (!existsSync(adapter)) return { ...action, brief };
  const args = cloud ? ["--role", role, "--task-name", name, "--message", brief] : ["prepare", "--role", role];
  const prepared = JSON.parse(run(process.execPath, [adapter, ...args]));
  return { ...action, spawn: cloud ? prepared.spawn : { ...prepared.spawn, task_name: name, message: brief } };
}

function ownerLaunch(issue, claim, options) {
  const environment = claim.environment;
  const project = environment === "cloud" ? primaryWorktree(options.project) : options.project;
  const invocation = roleCommand("start", issue.url, claim.owner, { ...options, environment, project });
  const brief = [
    invocation,
    `Read and follow ${resource("../references/autopilot-owner.md")}. Use the injected copy if present. Report opening, readiness or blockers directly.`,
  ].join("\n");
  const action = launch("PR owner", claim.owner, brief, { ...options, environment: claim.environment });
  return action.host ? { ...action, workspace: options.workspace, base: claim.base, branch: claim.branch } : action;
}

function verifierLaunch(pr, record, options) {
  const evidence = options["check-record"] ? ["--check-record", options["check-record"]] : [];
  const environment = record.environment;
  const project = environment === "cloud" ? primaryWorktree(options.project) : options.project;
  const inspection = roleCommand("inspect", pr.url, record.verifier, { environment, project, home: options.home, host: options.host }, ...evidence);
  const brief = [
    inspection,
    `Read and follow ${resource("../references/pr-verifier.md")} before deciding. Use the injected copy if present. Inspect the returned originals and diff before checks and publication.`,
  ].join("\n");
  return launch("verifier", record.verifier, brief, { ...options, environment: record.environment });
}

function slots(options) {
  if (options.slots === undefined) return null;
  use(/^\d+$/.test(options.slots) && Number.isSafeInteger(Number(options.slots)), "Supply the currently observed number of free native slots.");
  return Number(options.slots);
}

function requireClaim(issue, options) {
  const claim = claimOf(issue);
  use(claim?.type === "owner" && issue.state === "open" && claim.owner === options.assignment
    && claim.environment === options.environment, "The caller has no active writer assignment for this ticket and environment.");
  return claim;
}

async function next(tickets, options) {
  authorized(options);
  use(tickets.length, "Supply the authorized ticket references.");
  let free = slots(options);
  let repair;
  if (options.review !== undefined || options["reviewed-revision"] !== undefined || options.finding !== undefined) {
    use(tickets.length === 1 && /^https:\/\/\S+$/.test(options.review ?? "") && oid(options["reviewed-revision"])
      && options.finding?.length && options.finding.every(finding => finding.trim()),
      "For one project repair ticket supply --review <link> --reviewed-revision <sha> --finding <reference> for each finding.");
    repair = { criteria: readOriginals(tickets[0]).revision, project: options.review, reviewedRevision: options["reviewed-revision"], findings: options.finding };
  }
  if (options.needed) return { action: "capacity", reason: "Finish the outstanding native delegation first." };
  use(!options.branch || tickets.length === 1, "An explicit branch belongs to one ticket.");
  use(!options.workspace || tickets.length === 1, "An explicit writer workspace belongs to one ticket.");
  const urls = [...new Set(tickets.map(url => ref(url, issueUrl).url.toLowerCase()))];
  const facts = await reader.issues(urls);
  const scope = Object.fromEntries(urls.map(url => [url,
    { kind: facts[url]?.kind ?? "code", base: options.base, authorized: true }]));
  const completions = {};
  for (const value of options["confirmed-human"] ?? []) {
    const url = ref(value, issueUrl).url.toLowerCase();
    scope[url] = { ...scope[url], kind: "human" };
    completions[url] = true;
  }
  const result = await queryFrontier({ tickets: scope, facts, completions,
    ...(urls.length === 1 ? { mode: "known", ticket: urls[0] } : {}) }, reader);
  const blocked = result.report.changes.filter(row => row.status !== "eligible" && row.status !== "complete");
  const complete = result.report.changes.filter(row => row.status === "complete").map(row => row.ticket);
  const candidates = new Map();
  const records = {};
  for (const row of result.eligible) {
    const issue = readIssue(row.ticket);
    if (paused(issue)) {
      blocked.push({ ticket: issue.url, reason: "paused" });
      continue;
    }
    if (reserved(issue)) {
      blocked.push({ ticket: issue.url, reason: "reserved" });
      continue;
    }
    const retained = claimOf(issue);
    if (!retained && retainedHandoff(issue)) {
      blocked.push({ ticket: issue.url, reason: "reconcile-assignment-history" });
      continue;
    }
    const retry = retained && options["never-started"] === retained.owner && !retained.ownerRetry && !retained.pr;
    const kind = scope[row.ticket].kind;
    use(!repair || kind === "code", "A project repair requires a code delivery ticket.");
    if (retry) {
      use(!row.pr && retained.environment === options.environment
        && (kind !== "code" || retained.type === "owner" && retained.base === options.base),
      "The proposed assignment retry has remote work or a different scope. Reconcile the existing assignment.");
    }
    const role = kind === "code" ? "PR owner" : "reader";
    const environment = options.environment;
    const job = { id: row.ticket, kind, role, environment, frontier: row, route: { role, environment, status: "ready" } };
    records[job.id] = { identity: retained && !retry
      ? { status: "pending", assignmentId: retained.owner, repository: issue.repository, branch: retained.branch }
      : { status: "clear" } };
    if (kind === "code") {
      const branch = retained?.branch ?? options.branch ?? `feat/${issue.number}-delivery`;
      use(branch.startsWith(`feat/${issue.number}-`) && branch !== options.base, "The branch must belong to the ticket.");
      Object.assign(job, { branch, base: options.base, repository: issue.repository });
      records[job.id].workspace = { status: "absent" };
    }
    candidates.set(job.id, { issue, job, retained, retry });
  }

  const jobs = [...candidates.values()].map(candidate => candidate.job);
  const readRemote = jobs.filter(job => job.kind === "code" && records[job.id].identity.status === "clear");
  const deliveryFacts = await reader.deliveryFacts(readRemote);
  for (const job of readRemote) Object.assign(records[job.id], deliveryFacts[job.id]);

  use(!options["can-finish"] || free !== null, "The observed completion route requires observed native capacity.");
  const active = options["can-finish"] ? [{ id: options["can-finish"], state: "running", occupies: true, canFinishWithoutLaunch: true }] : [];
  const launches = [];
  const batch = { launches, blocked, complete };
  while (jobs.length) {
    const choice = planAdmission({ jobs, records, active, capacity: { free, tryUnknown: true } });
    if (!["launch", "prepare-workspace"].includes(choice.action)) {
      const held = new Set();
      for (const blocker of choice.blockers) {
        const assignment = candidates.get(blocker.id)?.retained?.owner;
        held.add(blocker.id);
        blocked.push({ ...blocker, ticket: blocker.id, ...(assignment && { assignment }) });
      }
      const waiting = jobs.map(job => job.id).filter(id => !held.has(id));
      if (waiting.length) {
        batch.waiting = waiting;
        if (!launches.length) batch.action = choice.action === "wait-for-progress" ? choice.action : "capacity";
      }
      break;
    }
    const { issue, job, retained, retry } = candidates.get(choice.id);
    const claim = {
      type: job.kind === "code" ? "owner" : "reader",
      owner: task(job.kind === "code" ? "pr_owner" : "reader", issue.number),
      environment: job.environment,
      ...(retry && { ownerRetry: retained.owner }),
      ...(job.kind === "code" && { fresh: !retry || retained.fresh === true, base: job.base, revision: choice.baseSha, branch: job.branch, ...((retained?.repair ?? repair) && { repair: retained?.repair ?? repair }) }),
    };
    const action = job.kind === "code" ? ownerLaunch(issue, claim, options)
      : launch(job.role, claim.owner, [
        `Execution environment: ${claim.environment}`,
        `Ticket URL: ${issue.url}`,
        "Read the original ticket and applicable parent agreement. Return independent evidence to the coordinator.",
      ].join("\n"), options);
    try {
      assign(issue, claim);
    } catch (cause) {
      const pending = [...launches, { ticket: issue.url, task: claim.owner }];
      throw new Error("Reconcile Handoffs and native starts before retrying: "
        + pending.map(item => item.ticket + " " + item.task).join(", ") + ". " + cause.message, { cause });
    }
    launches.push({ ...action, ticket: issue.url });
    records[job.id].identity = { status: "pending", assignmentId: claim.owner, repository: issue.repository, branch: job.branch };
    jobs.splice(jobs.indexOf(job), 1);
    if (free !== null) free -= 1;
  }
  return launches.length || blocked.length || batch.action ? batch : { ...batch, action: "idle" };
}

function start(ticket, options) {
  const issue = readIssue(ticket);
  const claim = requireClaim(issue, options);
  const requirements = readOriginals(ticket);
  const workspace = ownerWorkspace(issue, claim, options);
  return { ticket, workspace, branch: claim.branch, base: claim.base, assignedRevision: claim.revision,
    pickup: Boolean(options.pickup), pr: claim.pr, requirements: requirements.text, origin: requirements.origin,
    commentPass: roleCommand("comment-pass", ticket, claim.owner, { ...options, workspace }),
    ...(claim.repair && { repair: claim.repair }),
    submit: roleCommand("submit", ticket, claim.owner, { ...options, workspace }),
    submission: "Submit commits staged changes with --message, checks the clean head, pushes, and opens or reuses the linked PR. A new PR body includes the check summary." };
}

function commentPass(ticket, options) {
  const issue = readIssue(ticket);
  const claim = requireClaim(issue, options);
  const cwd = checkOwnerWorkspace(issue, claim, options);
  const reservation = join(git(cwd, "rev-parse", "--path-format=absolute", "--git-common-dir"), `mmw-comments-${issue.number}`);
  const spent = { status: "already-assigned", ticket };
  const reservedPass = () => {
    const result = { ...spent, reason: "reservation-exists" };
    try {
      const saved = JSON.parse(readFileSync(reservation, "utf8"));
      const expectedTask = new RegExp(`^comment_sicko_${issue.number}_[a-f0-9]{8}$`);
      if (saved?.ticket === ticket && typeof saved.name === "string" && expectedTask.test(saved.name)) result.task = saved.name;
    } catch {
      return result;
    }
    return result;
  };
  if (claim.repair) return { ...spent, reason: "project-repair" };
  if (existsSync(reservation)) return reservedPass();
  const pr = claim.pr ?? issuePRs(issue, claim.branch, claim.base);
  if (pr) return { ...spent, reason: "pr-exists", pr };
  const name = task("comment_sicko", issue.number);
  const action = launch("comment-sicko", name,
    `Use only ${cwd}. Inspect the settled working diff against ${claim.revision} once. Delete eligible comments directly where writable. Return one report and stop.`, options);
  try {
    writeFileSync(reservation, JSON.stringify({ ticket, name }), { mode: 0o600, flag: "wx" });
  } catch (error) {
    if (error.code === "EEXIST") return reservedPass();
    throw error;
  }
  return action;
}

function verificationBody(body, head, { base, checkSummary, checkCoverage }) {
  const { selected, passed, failed, skipped, blocked, "internal-error": errors } = checkSummary;
  const summary = `- Repository checks for \`${head}\` (base \`${base}\`): `
    + `${selected} selected, ${passed} passed, ${failed} failed, ${skipped} skipped, ${blocked} blocked, ${errors} internal errors.`
    + (checkCoverage ? ` ${checkCoverage}` : "");
  const heading = headingsIn(body).find(({ depth, title }) => depth === 2 && title === "Verification");
  const newline = body.match(/\r?\n/)?.[0] ?? "\n";
  if (!heading) return [body, "## Verification", summary].filter(Boolean).join(newline.repeat(2));
  const end = body.indexOf("\n", heading.offset) + 1;
  if (!end) return `${body}${newline.repeat(2)}${summary}`;
  const after = body.slice(end);
  const spacing = /^\r?\n/.test(after) ? newline : newline.repeat(2);
  return `${body.slice(0, end)}${newline}${summary}${spacing}${after}`;
}

function changedTarget(pr, previousTarget, targetTip) {
  use(oid(previousTarget) && oid(targetTip), "Cannot confirm both target revisions. Recover the original ready receipt.");
  const range = `${previousTarget}...${targetTip}`;
  const impact = { previousTarget, targetTip, compare: `https://github.com/${pr.repository}/compare/${range}` };
  try {
    const diff = JSON.parse(gh("api", `${pr.root}/compare/${range}`));
    if (diff.base_commit?.sha === previousTarget && diff.merge_base_commit?.sha === previousTarget
        && diff.status === "ahead" && Array.isArray(diff.files)) {
      const files = diff.files.flatMap(file => [file.filename, file.previous_filename].filter(Boolean));
      impact.changedPaths = files.slice(0, 30);
      if (files.length > impact.changedPaths.length) impact.morePaths = true;
      if (files.includes(".agents/checks.json")) impact.checkConfigChanged = true;
      else if (diff.files.length < 300) impact.checkConfigChanged = false;
    }
  } catch {
    impact.comparisonUnavailable = true;
  }
  if (impact.checkConfigChanged === undefined) impact.comparisonIncomplete = true;
  return {
    ...impact,
    next: "Coordinator: assess changed files, callers and check selection. Send accepted evidence to the assigned writer.",
    refresh: `Resubmit the same head with --prepared-target ${targetTip} --merge-evidence <https-url>`,
  };
}

async function submit(ticket, options) {
  const issue = readIssue(ticket);
  const claim = requireClaim(issue, options);
  const cwd = checkOwnerWorkspace(issue, claim, options);
  const before = issuePRs(issue, claim.branch, claim.base);
  const known = before && readPR(before);
  use(!known || linked(known, ticket), "Existing branch PR must link to this execution ticket.");
  use(!claim.pr || before === claim.pr, "The assigned PR changed.");
  let description;
  let ticketReference = "";
  if (!known) {
    use(options.title && options["body-file"], "Use the title and PR body for a new PR.");
    description = readFileSync(options["body-file"], "utf8");
    const scope = { repository: issue.repository, base: { ref: claim.base } };
    if (!linked({ ...scope, body: description }, ticket)) ticketReference = `\n\nRefs ${ticket}\n`;
    use(linked({ ...scope, body: description + ticketReference }, ticket),
      "Use a visible Refs link to the delivery ticket. Remove closing keywords for project PRs.");
  }
  const { text, revision: criteria } = readOriginals(ticket);
  const source = options.resolves && (claim.repair ?? (known && history(known, ticket, comments(known), claim).repair));
  if (options.resolves) {
    use(source && options.resolves === (source.project ?? source.source), "Use the allocated repair source.");
    use(source.criteria === criteria, "The original requirements changed before repair.");
  }
  const localTarget = submissionTarget(cwd, claim.base);
  const missingChecks = checkToolBlocker(cwd, localTarget);
  if (missingChecks) return { ticket, head: git(cwd, "rev-parse", "HEAD"), ...missingChecks };
  const { head, tree, ...checkProof } = checkedHead(cwd, claim.environment, localTarget,
    { message: options.message, namedCommands: commandLiterals(text) });
  use(head !== claim.revision || Boolean(known), "There is no settled change to submit.");
  if (source) use(head !== (source.reviewedRevision ?? source.originalHead) && head !== claim.revision,
    "The owner resolution requires a corrected head.");
  if (options["export-evidence"]) checkProof.portableEvidence = exportCheckEvidence(cwd, claim.environment,
    { head, ...checkProof }, options["export-evidence"]);
  if (known?.head.sha !== head) {
    const tracked = git(cwd, "for-each-ref", "--format=%(objectname)", `refs/remotes/origin/${claim.branch}`);
    const remote = git(cwd, "ls-remote", "--heads", "origin", `refs/heads/${claim.branch}`).split("\t")[0];
    use(remote === tracked, "The remote writer branch changed. Reconcile its last confirmed push before submitting.");
    projectCommand("git", ["push", "-u", "origin", `HEAD:refs/heads/${claim.branch}`], { cwd, environment: claim.environment });
  }
  let url = before;
  if (!url) {
    description = verificationBody(description, head, checkProof) + ticketReference;
    try {
      url = gh("pr", "create", "--repo", issue.repository, "--base", claim.base, "--head", claim.branch,
        "--title", options.title, "--body", description, ...(options.draft ? ["--draft"] : []));
    } catch (error) {
      url = issuePRs(issue, claim.branch, claim.base);
      if (!url) throw error;
    }
  }
  const pr = readPR(url);
  use(pr.head.sha === head && pr.head.ref === claim.branch && pr.base.ref === claim.base && linked(pr, ticket)
    && pr.head.repo?.full_name?.toLowerCase() === issue.repository.toLowerCase(), "The forge did not confirm the submitted PR.");
  use(before || pr.body === description, "The forge did not confirm the submitted PR body with the check summary.");
  const gate = await reader.readiness(url);
  const gateMatches = gate?.pr === url && gate.head === head && gate.base === pr.base.ref && gate.state === "OPEN";
  const draft = [gateMatches ? gate.draft : undefined, pr.draft].find(value => typeof value === "boolean") ?? null;
  const submitted = { ticket, pr: url, head, owner: claim.owner, target: pr.base.ref, checkedTargetTip: localTarget, draft, ...checkProof };
  let pending = readinessBlocker(gate, url, pr.base.ref, head)?.code ?? (gate.targetTip !== localTarget ? "target-changed" : undefined);
  if (options.draft && draft !== null) pending = draft ? "draft-gate" : "draft-request-unmet";
  if (pending) return { status: "opened", ...submitted, pending,
    ...(pending === "target-changed" && changedTarget(pr, localTarget, gate.targetTip)) };
  const evidence = options.evidence;
  if (evidence) use(/^https:\/\//.test(evidence), "Portable evidence must be a link the verifier can read.");
  const rows = comments(pr);
  const prior = rows.findLast(row => row.type === "ready" && row.head === head && row.owner === claim.owner && row.ticket === ticket);
  const exact = rows.find(row => row.type === "ready" && row.head === head && row.owner === claim.owner && row.ticket === ticket
    && row.target === claim.base && row.targetTip === gate.targetTip);
  const mergeEvidence = options["merge-evidence"];
  if (prior && !exact) {
    if (!options["prepared-target"] && !mergeEvidence) return { status: "opened", ...submitted, pending: "target-changed",
      ...changedTarget(pr, prior.targetTip, gate.targetTip) };
    use(options["prepared-target"] === gate.targetTip && /^https:\/\//.test(mergeEvidence ?? ""),
      "Refresh the ready head with merge-preparation evidence for the current target.");
  }
  const receipt = exact?.link ?? note(pr, { type: "ready", key: `${head}@${gate.targetTip}`, head, tree, owner: claim.owner, ticket,
    target: claim.base, targetTip: gate.targetTip, ...(evidence && { evidence }), ...(mergeEvidence && { mergeEvidence }) },
  `Delivery ready at \`${head}\`.${evidence ? `\n\nCheck evidence: ${evidence}` : ""}${mergeEvidence ? `\n\nMerge preparation: ${mergeEvidence}` : ""}`, rows);
  const resolution = options.resolves && note(pr, {
    type: "resolution", key: receipt, ticket, owner: claim.owner, source: options.resolves, head, tree, criteria,
    target: claim.base, targetTip: gate.targetTip,
  }, `Owner ${claim.owner} addressed all findings from ${options.resolves} at \`${head}\`. Readiness: ${receipt}`, rows);
  return { status: "ready", ...submitted, resolution, readiness: receipt,
    confirmed: "Selected checks accepted for the clean head, pushed head confirmed on the linked PR, and forge readiness confirmed.",
    receive: operationCommand("receive", url, options, ["--ticket", ticket, "--check-record", checkProof.checkRecord]) };
}

function delivery(pr, issue, environment) {
  if (!issue) return {};
  const claim = claimOf(issue);
  use(linked(pr, issue.url) && claim?.type === "owner" && claim.branch === pr.head.ref && claim.base === pr.base.ref
    && (!claim.pr || claim.pr === pr.url) && pr.head.repo?.full_name?.toLowerCase() === issue.repository.toLowerCase(),
  "PR does not match the recorded delivery assignment.");
  use(claim.environment === environment, "Use the recorded assignment environment or reconcile an authorized handoff.");
  return { issue, claim };
}

const passing = outcome => ["PASS", "PASS+NOTES"].includes(outcome);
const scopeOf = (pr, ticket, projectRepair) => ({
  kind: projectRepair ? "project-repair" : "verify", repository: pr.repository,
  assignment: ticket ?? pr.url, outcome: "settled PR delivery", criteria: ticket ?? pr.url, ...projectRepair,
});

function history(pr, ticket, rows, claim) {
  const scope = scopeOf(pr, ticket, claim?.repair);
  const launches = rows.filter(row => row.type === "verify" && row.ticket === ticket);
  const certified = rows.filter(row => row.type === "verdict-received");
  const ignored = rows.filter(row => row.type === "never-started");
  const checks = [];
  for (const launch of launches) {
    const { verifier, attempt, head, owner } = launch;
    use(attempt === 1, "Reconcile historical Verify attempts without relaunching.");
    const skip = ignored.find(item => item.key === verifier);
    const evidence = certified.find(item => item.key === verifier);
    const item = { id: verifier, owner, revision: head, state: "pending" };
    if (skip) Object.assign(item, { state: "never-started", evidence: skip.link });
    if (evidence) Object.assign(item, { state: "published", verifier, evidence: evidence.publication, outcome: evidence.outcome });
    checks[0] ??= [];
    checks[0].push(item);
  }
  const record = { scope, checks, launches };
  const allocation = rows.find(row => row.type === "repair");
  const project = claim?.repair;
  if (!allocation && !project) return record;
  const failed = checks[0]?.at(-1);
  const verdict = rows.find(row => row.type === "verdict" && row.link === failed?.evidence);
  if (allocation) {
    use(!project && claim && allocation.owner === claim.owner && allocation.key === ticket
      && failed?.outcome === "FAIL" && verdict?.key === failed.verifier && verdict.head === failed.revision
      && verdict.outcome === "FAIL" && verdict.ticket === ticket && verdict.target === pr.base.ref
      && (!allocation.source || allocation.source === verdict.link), "Reconcile the original repair allocation.");
  }
  const source = project?.project ?? verdict.link;
  const criteria = project ? project.criteria : verdict.criteria;
  const originalHead = project?.reviewedRevision ?? failed.revision;
  const resolution = rows.findLast(row => row.type === "resolution" && row.source === source && row.owner === claim.owner
    && row.head === pr.head.sha && row.head !== originalHead && row.head !== claim.revision && row.ticket === ticket
    && row.target === pr.base.ref && row.criteria === criteria && oid(row.tree) && oid(row.targetTip)
    && rows.some(ready => ready.type === "ready" && ready.link === row.key && ready.head === row.head
      && ready.tree === row.tree && ready.owner === row.owner && ready.ticket === ticket
      && ready.target === row.target && ready.targetTip === row.targetTip));
  record.repair = { id: project?.project ?? allocation.link, owner: claim.owner, source, criteria, originalHead,
    ...(resolution && { revision: resolution.head, evidence: resolution.link }) };
  return record;
}

function confirmPublication(pr, record, options, rows) {
  const { publication, verifier } = options;
  const launch = record.launches.find(item => item.verifier === verifier);
  const verdict = rows.find(item => item.type === "verdict" && item.link === publication);
  use(launch && verdict && publication?.startsWith(`${pr.url}#issuecomment-`) && verdict.key === verifier
    && verifier !== launch.owner && verdict.head === launch.head && verdict.target === launch.target
    && verdict.targetTip === launch.targetTip && verdict.ticket === launch.ticket,
  "A native sibling's original publication for the reserved head is required.");
  use(!rows.some(item => item.type === "never-started" && item.key === verifier), "This verifier was superseded before it started.");
  const receipt = { type: "verdict-received", key: verifier, publication, outcome: verdict.outcome };
  const link = note(pr, receipt, `Confirmed independent verdict from ${verifier}: ${publication}`, rows);
  if (!rows.some(item => item.type === receipt.type && item.key === verifier)) rows.push({ ...receipt, link });
  return verdict;
}

function unboundHistory(rows, ticket, current) {
  return rows.some(row => ["verdict", "verdict-received", "never-started"].includes(row.type)
    && !current.launches.some(launch => launch.verifier === row.key))
    || rows.some(row => row.type === "resolution" && !current.repair)
    || rows.some(row => row.type === "verify" && row.ticket !== ticket);
}

async function receive(url, options) {
  const pr = readPR(url);
  const ticket = options.ticket;
  const issue = ticket && readIssue(ticket);
  authorized(options, issue);
  if (issue && !claimOf(issue)) return { status: "reconcile-assignment-history", pr: url, ticket };
  const { claim } = delivery(pr, issue, options.environment);
  if (issue) use(claim.owner === options.owner, "Use the actual native writer's delivery event.");
  const rows = comments(pr);
  if (rows.some(row => row.type === "repair") && !rows.some(row => row.type === "verify" && row.ticket === ticket)) {
    return { status: "reconcile-verification-history", pr: url, ticket };
  }
  const current = history(pr, ticket, rows, claim);
  if (unboundHistory(rows, ticket, current) || (!current.launches.length && !claim?.fresh && !options["confirmed-new"])) {
    return { status: "reconcile-verification-history", pr: url, ticket };
  }
  const last = current.launches.at(-1);
  const source = last?.source ?? options.source;
  use(ticket || (issueUrl.test(source) && (!options.source || options.source === source)),
    "Standalone verification requires the same agreed original issue URL.");
  if (!ticket) authorized(options, readIssue(source));
  if (issue && !claim.pr) assign(issue, { ...claim, pr: url });
  const ready = ticket ? rows.filter(row => row.type === "ready" && row.head === pr.head.sha
    && row.owner === claim.owner && row.ticket === ticket && row.target === pr.base.ref) : [];
  if (ticket && !ready.length) return { status: "waiting-for-owner-readiness", pr: url };
  if (options.publication || options.verifier) {
    const verdict = confirmPublication(pr, current, options, rows);
    return { status: "verdict", pr: url, head: verdict.head, verdict: verdict.outcome, publication: verdict.link };
  }
  if (options["never-started"] && !rows.some(row => row.type === "never-started" && row.key === options["never-started"])) {
    use(last?.verifier === options["never-started"] && !rows.some(row => row.type === "verdict" && row.key === last.verifier),
      "The host must establish the exact pending verifier never started and cannot still start.");
    const receipt = { type: "never-started", key: last.verifier };
    const link = note(pr, receipt, `Native host confirmed no start for ${last.verifier}.`, rows);
    rows.push({ ...receipt, link });
  }
  const record = history(pr, ticket, rows, claim);
  const decision = verificationDecision({ scope: record.scope, revision: pr.head.sha, record });
  if (decision.next === "use-repair") {
    const resolution = decision.mergeEvidence;
    return { status: "repair-ready", pr: url, resolution, publication: record.repair.source,
      land: operationCommand("land", url, options, ["--ticket", ticket, "--owner", claim.owner, "--resolution", resolution]) };
  }
  if (decision.next === "repair") {
    if (!options.repair) return { status: "assess-failure", pr: url, verdict: decision.verdicts.at(-1).evidence };
    use(issue && decision.verdicts.at(-1).revision === pr.head.sha, "Repair must start from the confirmed failed delivery.");
    const repair = note(pr, { type: "repair", key: ticket, owner: claim.owner, source: decision.verdicts[0].evidence },
      `One consolidated repair authorized for ${claim.owner}.\n\n${decision.verdicts.at(-1).evidence}`, rows);
    return { action: "resume-owner", owner: claim.owner, pr: url, repair, resolves: decision.verdicts[0].evidence };
  }
  if (decision.next === "escalate") {
    const prior = rows.find(row => row.type === "pause" && row.key === decision.pause.evidence);
    const receipt = note(pr, { type: "pause", key: decision.pause.evidence },
      `Delivery paused for ${decision.pause.outcome}.

${decision.pause.evidence}`, rows);
    return { status: prior ? "paused" : "escalate", pr: url, publication: decision.pause.evidence, receipt };
  }
  if (!["launch", "retry-launch"].includes(decision.next)) {
    return { status: decision.next, pr: url, assignment: decision.launch, publication: decision.verdicts.at(-1)?.evidence };
  }
  const gate = await reader.readiness(url);
  const pending = readinessBlocker(gate, url, pr.base.ref, pr.head.sha)?.code;
  if (pending) return { status: "waiting-for-readiness", pr: url, pending };
  if (ticket && !ready.some(receipt => receipt.targetTip === gate.targetTip)) {
    return { status: "target-changed", pr: url, head: pr.head.sha, owner: claim.owner,
      ...changedTarget(pr, ready.at(-1).targetTip, gate.targetTip) };
  }
  if (slots(options) === 0 || options.needed) return { action: "capacity", pr: url, role: "verifier" };
  const verifier = task("pr_verifier", pr.number);
  const launchRecord = { type: "verify", key: verifier, verifier, owner: claim?.owner ?? options.owner ?? "standalone-writer",
    head: pr.head.sha, target: pr.base.ref, targetTip: gate.targetTip, attempt: decision.attempt,
    environment: options.environment, ...(ticket ? { ticket } : { source }) };
  const action = verifierLaunch(pr, launchRecord, options);
  note(pr, launchRecord, `Independent verification reserved for ${verifier} at \`${pr.head.sha}\`.`, rows);
  return { ...action, pr: url, head: pr.head.sha };
}

function reservation(pr, options) {
  const rows = comments(pr);
  const row = rows.find(item => item.type === "verify" && item.verifier === options.assignment);
  use(row && row.environment === options.environment && row.head === pr.head.sha && row.verifier !== row.owner
    && row.target === pr.base.ref && !rows.some(item => item.type === "never-started" && item.key === row.verifier),
  "No current independent assignment for this PR and revision.");
  return { row, rows };
}

function originals(row) {
  if (row.ticket) return readOriginals(row.ticket);
  use(issueUrl.test(row.source), "A standalone verifier needs the agreed original issue URL.");
  return readOriginals(row.source);
}

function verificationBase(workspace, row) {
  obtainCommit(workspace, row.targetTip);
  return git(workspace, "merge-base", row.targetTip, row.head);
}

async function inspect(url, options) {
  const pr = readPR(url);
  const { row, rows } = reservation(pr, options);
  use(!options.ticket || options.ticket === row.ticket, "The ticket does not match the independent assignment.");
  const { text, revision, origin } = originals(row);
  const workspace = await independentWorkspace(pr, row, options);
  const known = { ...options, workspace };
  let base;
  let gap;
  try { base = verificationBase(workspace, row); }
  catch (error) { gap = error.stderr?.trim() || error.message; }
  const namedCommands = commandLiterals(text);
  const receipt = { assignment: row.verifier, pr: url, head: row.head, criteria: revision, base, originalRecord: options["check-record"],
    ...(namedCommands.length && { namedCommands }) };
  writeFileSync(join(gitDir(workspace), "mmw-verifier.json"), JSON.stringify(receipt), { mode: 0o600, flag: "wx" });
  const ready = rows.find(item => item.type === "ready" && item.head === row.head && item.owner === row.owner && item.targetTip === row.targetTip);
  const blocker = base ? checkToolBlocker(workspace, row.targetTip)
    : { status: "incomplete", reason: "Recover the assigned range before verifying." };
  return { workspace, head: row.head, target: row.target, targetTip: row.targetTip, requirements: text, origin,
    checkEvidence: receipt.originalRecord, portableEvidence: ready?.evidence, ...(gap && { gap }),
    ...(base && { diff: shellCommand(["git", "-C", workspace, "diff", base, row.head]) }),
    ...(blocker ?? { checks: roleCommand("checks", url, row.verifier, known),
      publish: roleCommand("verdict", url, row.verifier, known, "--head", row.head) }) };
}

function verifiedCheckout(cwd, pr, row) {
  const record = join(gitDir(cwd), "mmw-verifier.json");
  const checkout = JSON.parse(readFileSync(record, "utf8"));
  use(realpathSync(git(cwd, "rev-parse", "--show-toplevel")) === realpathSync(cwd)
    && !git(cwd, "branch", "--show-current"), "Use the assigned detached worktree.");
  use(checkout.assignment === row.verifier && checkout.pr === pr.url && checkout.head === row.head
    && git(cwd, "rev-parse", "HEAD") === row.head && !git(cwd, "status", "--porcelain"),
  "Use the clean, isolated checkout for your assigned revision.");
  return { record, checkout };
}

function checks(url, options) {
  const pr = readPR(url);
  const { row } = reservation(pr, options);
  const cwd = options.workspace ?? process.cwd();
  const { record, checkout } = verifiedCheckout(cwd, pr, row);
  function save(status) {
    const temporary = record + "." + randomUUID() + ".tmp";
    writeFileSync(temporary, JSON.stringify({ ...checkout, checks: status }), { mode: 0o600, flag: "wx" });
    renameSync(temporary, record);
  }
  if (checkout.checks !== "failed") save("incomplete");
  if (!oid(checkout.base)) return { status: "incomplete", reason: "Recover the assigned range before verifying." };
  const blocker = checkToolBlocker(cwd, row.targetTip);
  if (blocker) return blocker;
  const result = verifierChecks(cwd, checkout, row.environment, options.evidence);
  if (result.status === "failed" || result.status === "passed") save(result.status);
  else if (checkout.checks === "failed") result.priorFailure = true;
  return result;
}

function verdict(url, options) {
  const pr = readPR(url);
  const { row, rows } = reservation(pr, options);
  const cwd = options.workspace ?? process.cwd();
  const { checkout } = verifiedCheckout(cwd, pr, row);
  use(options.head === row.head, "Publish for the assigned revision.");
  const { revision } = originals(row);
  use(revision === checkout.criteria, "The original requirements changed. Reconcile the current agreement before publishing.");
  use(["PASS", "PASS+NOTES", "FAIL"].includes(options.outcome) && options["body-file"], "Supply the verdict and its evidence.");
  if (passing(options.outcome)) {
    use(checkout.checks !== "failed", "Resolve the failed independent checks before publishing a passing verdict.");
    use(oid(checkout.base), "Recover the assigned range before publishing a passing verdict.");
    const blocker = checkToolBlocker(cwd, row.targetTip);
    use(!blocker, blocker?.reason);
    use(checkout.checks === "passed", "Complete independent checks before publishing a passing verdict.");
  }
  const body = readFileSync(options["body-file"], "utf8").trim();
  use(body.length > 0, "The independent verdict needs an evidence body.");
  const summary = `**${options.outcome}** · \`${row.head}\` · ${row.verifier}\n\n${body}`;
  const publication = note(pr, { type: "verdict", key: row.verifier, head: row.head, target: row.target,
    targetTip: row.targetTip, criteria: revision, outcome: options.outcome, ...(row.ticket ? { ticket: row.ticket } : {}) },
  summary, rows);
  const operation = passing(options.outcome) ? "land" : "receive";
  return { pr: url, head: row.head, verifier: row.verifier, verdict: options.outcome, publication,
    [operation]: operationCommand(operation, url, options,
      [...(row.ticket ? ["--ticket", row.ticket] : []), "--publication", publication]) };
}

function landingArgs(pr, record) {
  return [resource("./land-pr.mjs"), pr.repository, pr.number, record.target, record.targetTip, record.head];
}

function carryVerdict(pr, issue, claim, rows, proof, target, evidence, options) {
  use(issue && options.workspace && options["carry-verdict"] && /^https:\/\//.test(evidence ?? "")
    && oid(target) && target !== proof.targetTip,
  "A different head requires authorized clean-rebase evidence and the assigned checkout.");
  const head = pr.head.sha;
  const ready = rows.find(row => row.type === "ready" && row.head === head && row.owner === claim.owner
    && row.ticket === issue.url && row.target === pr.base.ref && row.targetTip === target);
  use(ready, "The rebased head needs its own ready check receipt for the prepared target.");
  const workspace = checkOwnerWorkspace(issue, claim, options);
  use(git(workspace, "rev-parse", "HEAD") === head && !git(workspace, "status", "--porcelain"),
    "Use the clean checkout of the rebased head.");
  use(git(workspace, "merge-base", target, head) === target, "The rebased head must descend from the prepared target.");
  const tree = git(workspace, "merge-tree", "--write-tree", target, proof.head);
  use(oid(tree) && tree === ready.tree && tree === git(workspace, "rev-parse", "HEAD^{tree}"),
    "The rebased tree differs from the verified merge result.");
}

function watchState(rows, mergeCommit, watchRequired, deployment) {
  const key = watchRequired ? `${mergeCommit}@${deployment ?? "all"}` : mergeCommit;
  const recoveryKey = `${key}@PASS`;
  const watched = rows.findLast(row => row.type === "watch" && (row.key === key || row.key === recoveryKey)
    && (!watchRequired || row.watchRequired === true && row.deployment === deployment));
  const deploymentEvidence = deployment && rows.find(row => row.type === "deployment" && row.key === key)?.link;
  return { key, recoveryKey, watched, deploymentEvidence,
    deploymentSuccess: deployment ? Boolean(deploymentEvidence) : watched?.outcome === "PASS" };
}

function verificationStatus(pr, ticket, rows, claim) {
  if (rows.some(row => row.type === "repair") && !rows.some(row => row.type === "verify" && row.ticket === ticket)) {
    return { next: "reconcile-verification-history" };
  }
  const record = history(pr, ticket, rows, claim);
  const launch = record.launches.at(-1);
  if (unboundHistory(rows, ticket, record) || (!launch && !claim?.fresh && !record.repair)) {
    return { next: "reconcile-verification-history" };
  }
  const decision = verificationDecision({ scope: record.scope, revision: pr.head.sha, record });
  const published = launch && rows.find(row => row.type === "verdict" && row.key === launch.verifier);
  const receipt = decision.verdicts.at(-1);
  if (receipt && (!published || receipt.evidence !== published.link || receipt.outcome !== published.outcome)) {
    return { next: "reconcile-verification-history" };
  }
  const next = decision.next === "reconcile-launch" && published ? "confirm-native-sender"
    : decision.next === "launch" ? "check-readiness" : decision.next;
  return { next, assignment: launch?.verifier, head: launch?.head,
    publication: published?.link ?? record.repair?.source, resolution: record.repair?.evidence, counts: decision.counts };
}

async function status(url, options) {
  use(!(options.ticket && options.source), "Use the assigned ticket or the standalone issue.");
  const pr = readPR(url);
  const rows = comments(pr);
  const pending = rows.find(row => row.type === "pending-merge");
  const savedSource = rows.findLast(row => row.type === "verify")?.source;
  const source = options.ticket ?? savedSource ?? options.source;
  use(!savedSource || source === savedSource && (!options.source || options.source === source),
    "Check the original standalone issue before resuming.");
  const issue = source && readIssue(source);
  const claim = options.ticket && claimOf(issue);
  if (claim) delivery(pr, issue, options.environment);
  const hold = paused(issue) ? "execution-paused" : reserved(issue) ? "operator-action" : undefined;
  const report = { pr: url, head: pr.head.sha, target: pr.base.ref, source, owner: claim?.owner, hold,
    readOnly: true, outstanding: [] };
  if (!pr.merged) {
    const gate = await reader.readiness(url);
    const ready = rows.findLast(row => row.type === "ready" && row.ticket === options.ticket
      && row.owner === claim?.owner && row.head === pr.head.sha && row.target === pr.base.ref);
    const verification = options.ticket && !claim ? { next: "reconcile-assignment-history" }
      : verificationStatus(pr, options.ticket, rows, claim);
    const blocker = readinessBlocker(gate, url, pr.base.ref, pr.head.sha);
    if (hold) report.outstanding.push("await-resumption");
    else if (pending) report.outstanding.push("reconcile-merge-request");
    else if (blocker) report.outstanding.push(blocker.code);
    else if (claim && !ready) report.outstanding.push("await-owner-readiness");
    else if (ready && gate.targetTip !== ready.targetTip) {
      report.outstanding.push("assess-target-change");
      report.change = changedTarget(pr, ready.targetTip, gate.targetTip);
    } else report.outstanding.push(verification.next);
    return { ...report, state: pr.state, targetTip: gate?.targetTip, readiness: ready?.link,
      verification, pendingMerge: pending?.link };
  }

  const commit = pr.merge_commit_sha;
  const base = pending?.targetTip ?? options["prepared-target"];
  const head = pending?.head ?? options.head;
  const target = pending ? pending.target ?? pr.base.ref : options.base;
  const merge = { commit, status: "unconfirmed" };
  if (oid(commit) && oid(base) && oid(head) && target) {
    try {
      const checked = JSON.parse(run(process.execPath, [resource("./land-pr.mjs"), pr.repository, pr.number,
        target, base, head, "--confirm", ...(options["expected-tree"] ? ["--expected-tree", options["expected-tree"]] : [])]));
      if (checked.mergeCommit === commit) Object.assign(merge, { status: "confirmed", base, head, tree: checked.tree });
    } catch (error) {
      merge.reason = error.stderr?.trim() || error.message;
    }
  }
  if (merge.status !== "confirmed") report.outstanding.push("reconcile-actual-merge");
  const result = issue && issueRecord(issue, "Result");
  const deployment = pending?.deployment ?? options["require-deployment"];
  const required = pending?.watchRequired ?? Boolean(deployment || options["require-watch"]);
  const { watched, deploymentSuccess, deploymentEvidence } = watchState(rows, commit, required, deployment);
  if (issue) {
    if (result?.type !== "landing" || result.pr !== url || result.mergeCommit !== commit || result.head !== head
      || result.base !== base || result.target !== target) report.outstanding.push(options.ticket ? "record-result" : "check-native-result");
    if (issue.state !== "closed") report.outstanding.push("close-issue");
    if (issue.labels.some(label => transientLabels.has(label.name))) report.outstanding.push("clear-transient-labels");
  }
  if (!watched || (required && watched.outcome !== "PASS")) report.outstanding.push("reconcile-watch");
  if (deployment && !deploymentSuccess) report.outstanding.push("confirm-deployment");
  if (claim && !rows.some(row => row.type === "release" && row.key === commit && row.owner === claim.owner)) {
    report.outstanding.push("confirm-release");
  }
  return { ...report, state: "merged", merge, verification: { evidence: pending?.publication },
    watch: { outcome: watched?.outcome ?? "unknown", evidence: watched?.link, deployment,
      ...(required && { deploymentSuccess, deploymentEvidence }) } };
}

async function land(url, options) {
  authorized(options);
  const pr = readPR(url);
  const issue = options.ticket && readIssue(options.ticket);
  authorized(options, issue);
  const { claim } = delivery(pr, issue, options.environment);
  const rows = comments(pr);
  const record = history(pr, options.ticket, rows, claim);
  const repaired = Boolean(options.resolution);
  let proof;
  if (repaired) {
    use(claim && options.owner === claim.owner && !options.verifier && !options.publication
      && record.repair?.evidence === options.resolution, "Use the assigned owner's exact resolution.");
    proof = { ...rows.find(row => row.link === options.resolution), outcome: "REPAIRED" };
  } else {
    if (!issue) {
      const source = record.launches.find(item => item.verifier === options.verifier)?.source;
      use(issueUrl.test(source), "Standalone landing requires the reserved original issue URL.");
      authorized(options, readIssue(source));
    }
    proof = confirmPublication(pr, record, options, rows);
    use(passing(proof.outcome), "Landing requires a passing verdict.");
  }
  const launch = repaired ? proof : record.launches.find(item => item.verifier === proof.key);
  const pending = rows.find(row => row.type === "pending-merge");
  const head = pr.head.sha;
  const carried = head !== proof.head;
  const preparedTarget = pending?.targetTip ?? options["prepared-target"] ?? proof.targetTip;
  const mergeEvidence = pending?.mergeEvidence ?? options["merge-evidence"];
  const deployment = pending?.deployment ?? options["require-deployment"];
  const watchRequired = pending?.watchRequired ?? Boolean(options["require-watch"] || deployment);
  use(!pending || ((!pending.target || pending.target === proof.target) && pending.head === head && pending.publication === proof.link && pending.verifiedHead === (carried ? proof.head : undefined)
    && (!options["prepared-target"] || options["prepared-target"] === preparedTarget)
    && (!options["require-watch"] || watchRequired)
    && (!options["require-deployment"] || options["require-deployment"] === deployment)),
  "Reconcile the outstanding merge against its exact authorized revision.");
  const verification = history(pr, options.ticket, rows, claim);
  if (carried) {
    if (!pending) carryVerdict(pr, issue, claim, rows, proof, preparedTarget, mergeEvidence, options);
    verification.carriedVerdict = { revision: head, verdictEvidence: proof.link, evidence: mergeEvidence };
  }
  const decision = verificationDecision({ scope: verification.scope, revision: head, record: verification });
  use(decision.next === (repaired ? "use-repair" : "use-verdict") && decision.mergeEvidence === (carried ? mergeEvidence : proof.link),
    "The applicable verdict or owner resolution must authorize the exact head.");
  const prepared = { ...proof, head, targetTip: preparedTarget };
  if (!pr.merged) {
    use(proof.criteria === originals(launch).revision, "The original requirements changed after verification.");
    use(!pending || options["confirmed-unmerged"], "Reconcile the pending merge before another write.");
    const gate = await reader.readiness(url);
    const blocked = readinessBlocker(gate, url, pr.base.ref, head)?.code;
    use(!blocked, `Landing blocked: ${blocked}.`);
    if (gate.targetTip !== preparedTarget) {
      const impact = changedTarget(pr, preparedTarget, gate.targetTip);
      throw new Error(`The target changed. Assess ${impact.compare} and refresh the prepared target and evidence before landing.`);
    }
    use(preparedTarget === proof.targetTip || /^https:\/\//.test(mergeEvidence ?? ""),
      "A refreshed target requires the coordinator's evidence for the prepared combination.");
    note(pr, { type: "pending-merge", key: head, head, ...(pending && !pending.target ? {} : { target: proof.target }), targetTip: preparedTarget, publication: proof.link,
      watchRequired, ...(deployment && { deployment }), ...(mergeEvidence && { mergeEvidence }), ...(carried && { verifiedHead: proof.head }) },
    `Authorized merge of \`${head}\` onto \`${preparedTarget}\`.\n\n${[proof.link, mergeEvidence].filter(Boolean).join("\n")}`, rows);
  } else {
    use(pending, "The merge has no retained Autopilot landing authorization.");
  }
  const actual = JSON.parse(run(process.execPath, [
    ...landingArgs(pr, prepared), ...(pr.merged ? ["--confirm"] : []),
  ], { timeout: 85_000 }));
  const saved = issue && issueRecord(issue, "Result");
  const { key: watchKey, recoveryKey: watchRecoveryKey, watched, deploymentSuccess,
    deploymentEvidence: recordedDeployment } = watchState(rows, actual.mergeCommit, watchRequired, deployment);
  const evidence = repaired ? { publication: record.repair.source, resolution: proof.link,
    owner: claim.owner, reviewedHead: record.repair.originalHead, originalOutcome: claim.repair ? "PROJECT_REVIEW" : "FAIL" }
    : { publication: proof.link, verifier: proof.key };
  const result = { type: "landing", ...(issue && { ticket: issue.url }), pr: url, ...actual,
    verdict: proof.outcome, ...evidence, ...(carried && { verifiedHead: proof.head, mergeEvidence }),
    watch: watched?.outcome ?? "pending", watchRequired, ...(deployment && { deployment }),
    ...(watchRequired && { deploymentSuccess, ...(recordedDeployment && { deploymentEvidence: recordedDeployment }) }) };

  let closed = issue && saveIssueRecord(issue, "Result", result, `Delivered in ${url} at \`${actual.mergeCommit}\`. ${result.verdict}: ${result.publication}${repaired ? " → " + proof.link : ""}`, true);
  let observed;
  let observation;
  let watchEvidence = watched?.link;
  let deploymentEvidence = recordedDeployment;
  if (!watched || (watchRequired && watched.outcome === "FAIL") || (deployment && !recordedDeployment)) {
    try {
      observed = run(process.execPath, [resource("./watch-merge.mjs"), pr.repository, actual.mergeCommit,
        "--since", actual.mergedAt, ...(deployment ? ["--require-deployment", deployment]
          : watchRequired ? ["--require-success"] : [])], { timeout: 30_000 });
    } catch (error) {
      observed = error.stdout;
    }
    const report = observed?.match(/^(PASS|FAIL|NO_RUNS|PENDING|UNKNOWN) [^\n]+(?:\n(DEPLOYMENT PASS [^\n]+))?/m);
    const status = report?.[1];
    const deploymentPassed = deployment && !result.deploymentSuccess
      && report?.[2] === `DEPLOYMENT PASS ${pr.repository} ${actual.mergeCommit}`;
    if (deploymentPassed) {
      deploymentEvidence = note(pr, { type: "deployment", key: watchKey },
        `Required workflow ${deployment} succeeded for \`${actual.mergeCommit}\`.`, rows);
      result.deploymentEvidence = deploymentEvidence;
      result.deploymentSuccess = true;
    }
    if (status !== watched?.outcome && (status === "PASS" || status === "FAIL" || (status === "NO_RUNS" && !watchRequired))) {
      watchEvidence = note(pr, { type: "watch", key: watched ? watchRecoveryKey : watchKey, outcome: status,
        watchRequired, ...(deployment && { deployment }) }, observed, rows);
      result.watch = status;
      if (watchRequired && !deployment) result.deploymentSuccess = status === "PASS";
    } else if (observed && status === watched?.outcome && watched?.comment.startsWith(`${observed}\n\n`)) {
      observed = undefined;
    }
    if (closed && (deploymentPassed || result.watch !== (watched?.outcome ?? "pending"))) {
      closed = saveIssueRecord(closed, "Result", result, "", true);
    }
    if (observed) observation = report?.[0].split("\n")[0];
  }
  const retainedRelease = rows.find(row => row.type === "release" && row.key === actual.mergeCommit);
  if (options.released && !retainedRelease) {
    use(claim?.owner === options.released, "The confirmed native release must match the writer assignment.");
    note(pr, { type: "release", key: actual.mergeCommit, owner: claim.owner },
      `Native host confirmed release of ${claim.owner}.`, rows);
  }
  let advanced;
  if (!options.released) {
    try {
      const authorizedDependents = options.queue && issue ? directDependents(issue, options.queue) : [];
      const tickets = [...new Set([...authorizedDependents, ...(options.next ?? [])])];
      if (tickets.length) advanced = await next(tickets, {
        base: proof.target,
        authorize: options.authorize,
        reserved: options.reserved,
        environment: options.environment,
        home: options.home,
        project: options.project,
        host: options.host,
        slots: options.slots,
        needed: options.needed,
        "can-finish": options["can-finish"],
        "confirmed-human": options["confirmed-human"],
      });
    } catch (error) {
      advanced = { action: "reconcile-dependents", reason: error.stderr?.trim() || error.message };
    }
  }
  return { pr: url, ...actual, status: saved && watched && watched.outcome === result.watch && !advanced && !options.release && !observed ? "idle" : "merged",
    confirmed: "Merge into target confirmed by both parents. Base is the first parent at landing.",
    verdict: result.verdict, ...evidence,
    ...(carried && { verifiedHead: proof.head, mergeEvidence }),
    ...(closed && { issue: { url: closed.url, state: closed.state, result: "recorded" } }),
    watch: result.watch, watchRequired, ...(deployment && { deployment }),
    ...(watchRequired && { deploymentSuccess: result.deploymentSuccess }),
    ...(watchEvidence && { watchEvidence }), ...(deploymentEvidence && { deploymentEvidence }), ...(observation && { observation }), ...(advanced && { advanced }),
    ...(claim && options.release && !retainedRelease && !options.released ? { release: { action: "native-release", owner: claim.owner, head: actual.head } } : {}) };
}

export const commands = { status, next, start, "comment-pass": commentPass, submit, receive, inspect, checks, verdict, land };
const strings = ["expected-tree", "resolves", "resolution", "environment", "home", "project", "base", "slots", "branch", "assignment", "workspace", "message", "title", "body-file",
  "ticket", "owner", "source", "head", "outcome", "verifier", "publication", "evidence", "export-evidence", "never-started", "check-record",
  "review", "reviewed-revision", "released", "queue", "prepared-target", "merge-evidence", "require-deployment", "host", "can-finish"];
const booleans = ["help", "authorize", "reserved", "draft", "needed", "repair", "confirmed-unmerged", "require-watch", "release", "pickup", "confirmed-new", "carry-verdict"];

const entry = process.argv[1];
if (import.meta.main ?? (entry && existsSync(entry) && pathToFileURL(realpathSync(entry)).href === import.meta.url)) try {
  const [operation, ...args] = process.argv.slice(2);
  if (operation === "--help" || operation === undefined) {
    console.log(help);
  } else {
    use(Object.hasOwn(commands, operation), help);
    const parsed = parseArgs({ args, allowPositionals: true, options: {
      ...Object.fromEntries(strings.map(name => [name, { type: "string" }])),
      ...Object.fromEntries(booleans.map(name => [name, { type: "boolean" }])),
      next: { type: "string", multiple: true },
      "confirmed-human": { type: "string", multiple: true },
      finding: { type: "string", multiple: true },
    } });
    const { values, positionals } = parsed;
    if (values.help) console.log(help);
    else {
      values.environment ??= process.env.MMW_AUTOPILOT_ENV ?? "local";
      use(["local", "cloud"].includes(values.environment), "Execution environment must be local or cloud.");
      use(!values.host || values.environment === "local" && ["codex", "agy", "native"].includes(values.host),
        "Select codex, agy or native only for the local environment.");
      use(positionals.length >= 1 && (operation === "next" || positionals.length === 1), help);
      console.log(JSON.stringify(await commands[operation](operation === "next" ? positionals : positionals[0], values)));
    }
  }
} catch (error) {
  console.error(`Autopilot: ${error.stderr?.trim() || error.message}`);
  process.exitCode = 1;
}
