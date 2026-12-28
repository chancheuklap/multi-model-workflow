#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { planAdmission } from "../../host-dispatch/scripts/admission.mjs";
import { githubReader } from "./ticket-frontier-github.mjs";
import { queryFrontier, issueUrl, pullUrl } from "./ticket-frontier.mjs";
import { verificationDecision } from "./verification-limits.mjs";

const help = `Usage: node prepare-autopilot.mjs [--github] [--codex-home ABSOLUTE_PATH] [--previous FILE] [--save FILE] < observations.json
Prepare one next action from current frontier, native assignments and PR delivery facts.
See ../references/autopilot-actions.md for inputs. No command here launches an agent, merges, or writes to GitHub.`;
const resource = path => fileURLToPath(new URL(path, import.meta.url));
const oid = value => typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
const text = value => typeof value === "string" && Boolean(value.trim());

function route(host, role) {
  return { role, environment: host.environment, status: text(role) ? host.routes?.[role] ?? "ready" : "unsupported" };
}

function launch(action, role, brief, options) {
  const taskName = role === "PR owner" ? "pr-owner" : role === "verifier" ? "pr-verifier" : role;
  const cloud = action.environment === "cloud";
  const helper = cloud ? resource("../../host-dispatch/scripts/prepare.mjs")
    : options["codex-home"] && resolve(options["codex-home"], "scripts/codex-delegate");
  const result = { ...action, role };
  if (!helper || (cloud && !existsSync(helper))) return { ...result, taskName, brief };
  const args = cloud ? ["--role", role, "--task-name", taskName, "--message", brief]
    : ["prepare", "--role", role];
  const prepared = JSON.parse(execFileSync(process.execPath, [helper, ...args], {
    encoding: "utf8", timeout: 20_000, maxBuffer: 1024 * 1024, stdio: ["ignore", "pipe", "pipe"],
  }));
  return { ...result, projectAccess: prepared.project_access,
    spawn: cloud ? prepared.spawn : { ...prepared.spawn, task_name: taskName, message: brief } };
}

function ownerBrief(action, assignment) {
  if (!isAbsolute(action.workspace)) throw new Error("Owner launch requires the absolute project workspace.");
  return [
    `Execution environment: ${action.environment}`,
    `Ticket URL: ${action.id}`,
    action.pr && `Existing PR URL: ${action.pr}`,
    `Worktree: ${action.workspace}`,
    `Branch: ${action.branch}`,
    `Base branch: ${action.base}`,
    `Starting base revision: ${action.baseSha}`,
    `Authorized scope: ${assignment.authorization}`,
    "Stopping point: Return the ready PR and settled head with check evidence to the coordinator.",
    action.checkpoint && `Checkpoint: ${action.checkpoint}`,
    assignment.constraints && `Temporary constraints: ${assignment.constraints}`,
  ].filter(Boolean).join("\n");
}

async function queueAction(input, options, reader) {
  const { frontier, host, work = {} } = input;
  const { report, snapshot } = await queryFrontier(frontier, reader);
  if (options.save) writeFileSync(options.save, JSON.stringify(snapshot), { mode: 0o600 });
  const descriptions = new Map(Object.entries(frontier.tickets).map(([url, description]) => [url.toLowerCase(), description]));
  const jobs = report.changes.reduce((candidates, row) => {
    const assignment = work[row.ticket];
    if (row.status !== "eligible" || !assignment) return candidates;
    const kind = row.action === "check-admission" ? "code" : "read-only";
    const role = kind === "code" ? "PR owner" : assignment.role;
    const description = descriptions.get(row.ticket);
    const repository = description.repository ?? row.ticket.match(issueUrl).slice(1, 3).join("/");
    candidates.push({ id: row.ticket, kind, role, environment: host.environment, route: route(host, role),
      frontier: row, repository, branch: assignment.branch, base: description.base });
    return candidates;
  }, []);
  if (!jobs.length) return report.changes.length ? { action: "frontier", changes: report.changes } : { action: "idle" };
  const records = { ...host.records };
  const missing = jobs.filter(job => {
    const record = records[job.id];
    return job.kind === "code" && text(job.branch) && text(job.base)
      && ["clear", "stopped"].includes(record?.identity?.status)
      && !(record.trunk?.status === "current" && ["current", "absent"].includes(record.branch?.status) && record.pulls?.complete);
  });
  if (reader && missing.length) {
    const observed = await reader.deliveryFacts(missing);
    for (const [id, facts] of Object.entries(observed)) records[id] = { ...records[id], ...facts };
  }
  const action = planAdmission({ ...host, jobs, records });
  if (action.action === "blocked" && action.blockers.some(blocker => blocker.code === "pending-launch")) {
    return { ...action, action: "reconcile-owner-launch" };
  }
  if (action.action !== "launch") return { ...action, changes: report.changes.filter(row => row.status !== "eligible") };
  const job = jobs.find(job => job.id === action.id);
  const assignment = work[action.id];
  if (!text(assignment.authorization)) throw new Error("Launch requires the coordinator's assigned authorization.");
  const brief = job.kind === "code" ? ownerBrief(action, assignment)
    : `Execution environment: ${host.environment}\nTicket URL: ${action.id}\nAuthorized scope: ${assignment.authorization}`;
  return launch(action, job.role, brief, options);
}

function handoff(report) {
  if (!issueUrl.test(report?.ticket) || !pullUrl.test(report.pr) || !oid(report.head) ||
      !text(report.base) || !text(report.branch) || !text(report.owner) || !text(report.checkRecord)) {
    throw new Error("Expected the original ticket, assigned PR, owner, pushed revision and check record.");
  }
  const { ticket, pr, base, branch, head, owner, checkRecord, portableEvidence, receipts, acceptanceEvidence } = report;
  return { ticket, pr, base, branch, head, owner, checkRecord, portableEvidence, receipts, acceptanceEvidence };
}

function verifierBrief(ready, delivery, decision) {
  const method = resource("../references/pr-verifier.md");
  const { workspace, verification } = delivery;
  if (!isAbsolute(workspace ?? "")) throw new Error("Verify requires an absolute isolated reader workspace.");
  return [
    `Execution environment: ${delivery.environment}`,
    `Ticket URL: ${ready.ticket}`,
    `PR URL: ${ready.pr}`,
    `Base branch: ${ready.base}`,
    `Branch: ${ready.branch}`,
    `Exact head: ${ready.head}`,
    `Isolated worktree: ${workspace}`,
    `Checks: ${ready.portableEvidence ?? ready.checkRecord}`,
    ...(ready.acceptanceEvidence ?? []).map(evidence => `Acceptance evidence: ${evidence}`),
    ...(verification.scope.findings ?? []).map(finding => `Original project finding: ${finding}`),
    ...decision.verdicts.map(verdict => `Prior independent publication: ${verdict.evidence}`),
    `Apply the following read-only PR verifier method. Resolve its relative links from ${method}. Stop after publishing the exact-head verdict and return its link directly to the coordinator.`,
    readFileSync(method, "utf8").trimEnd(),
  ].join("\n");
}

async function deliveryAction({ delivery, host }, options, reader) {
  const { report, verification, recordedHandoff } = delivery;
  const ready = handoff(report);
  const { ticket, pr, base, head, owner } = ready;
  const reference = { ticket, pr, base, head };
  if (report.status === "opened") {
    if (recordedHandoff === pr) return { action: "idle" };
    if (recordedHandoff !== null) return { action: "reconcile-handoff", ...reference };
    return { action: "record-handoff", ...reference };
  }
  if (report.status !== "ready") throw new Error("Expected an opened PR or final readiness report.");
  if (!verification) return { action: "reconcile-verification", ...reference };
  const { scope } = verification;
  const repo = pr.match(pullUrl).slice(1, 3).join("/");
  if (scope?.assignment !== ticket || scope.repository?.toLowerCase() !== repo.toLowerCase() ||
      !["verify", "project-repair"].includes(scope.kind)) {
    throw new Error("Verification scope does not match the delivered ticket and repository.");
  }
  const decision = verificationDecision({ scope, revision: head, record: verification });
  if (verification.checks.flat().some(check => check.verifier &&
    (check.verifier === check.owner || check.verifier === owner))) {
    throw new Error("Verification record names a writer as its independent verifier.");
  }
  const latest = decision.verdicts.at(-1);
  if (latest && !latest.evidence.startsWith(`${pr}#`)) {
    return { action: "reconcile-verdict-publication", ...reference, verdict: latest.evidence };
  }
  if (decision.next === "use-verdict") {
    const gates = delivery.readiness ?? await reader?.readiness(pr);
    if ((reader || gates) && (gates?.pr !== pr || gates.head !== head || gates.base !== base ||
        gates.state !== "OPEN" || gates.draft !== false || gates.threads?.complete !== true)) {
      return { action: "reconcile-readiness", ...reference, publication: latest.evidence, gates };
    }
    return { action: "prepare-merge", ...reference, verdict: decision.mergeEvidence, publication: latest.evidence,
      verifier: latest.verifier, receipts: ready.receipts, checkRecord: ready.portableEvidence ?? ready.checkRecord, gates };
  }
  if (!["launch", "retry-launch"].includes(decision.next)) {
    return { action: decision.next, ...reference, owner, launch: decision.launch,
      verifier: decision.verifier ?? decision.recoverPublication, pause: decision.pause, verdict: latest?.evidence };
  }
  const launchKey = `${decision.scopeKey}:${decision.attempt}:${decision.next}`;
  const action = planAdmission({ ...host, jobs: [{ kind: "verification", id: ticket, role: "verifier",
    environment: host.environment, route: route(host, "verifier"), launchKey }] });
  if (action.action !== "launch") return { ...action, ...reference };
  const reservation = { id: launchKey, owner, revision: head, attempt: decision.attempt, state: "pending" };
  return launch({ ...action, reservation }, "verifier", verifierBrief(ready, { ...delivery, environment: host.environment }, decision), options);
}

function landingAction(landing) {
  const { ticket, pr, target, base, head, receipt, watch, result, issue, release } = landing;
  const match = pr?.match(pullUrl);
  if (!match || !text(target) || !oid(base) || !oid(head) || (ticket && !issueUrl.test(ticket))) {
    throw new Error("Expected the retained PR, exact head and prepared target.");
  }
  const [, owner, name, number] = match;
  const repository = `${owner}/${name}`;
  if (!receipt) {
    if (landing.pending !== true) return { action: "reconcile-landing", pr, target, base, head };
    return { action: "confirm-merge", args: [repository, number, target, base, head, "--confirm"] };
  }
  const { mergeCommit } = receipt;
  if (receipt.status !== "merged" || !oid(mergeCommit) || receipt.target !== target ||
      receipt.base !== base || receipt.head !== head) {
    return { action: "reconcile-landing", pr, target, base, head, mergeCommit };
  }
  const next = [];
  if (watch === "needed") next.push("start-watch");
  if (!["needed", "active", "settled"].includes(watch)) next.push("reconcile-watch");
  if (ticket) {
    if (result === "missing" && text(landing.verdict)) next.push("record-result");
    else if (result === "saved" && issue === "open") next.push("close-issue");
    else if (result !== "saved" || issue !== "closed") next.push("reconcile-issue");
  }
  if (release === "safe") next.push("release-owner");
  return next.length ? { action: "post-merge", next, ticket, pr, head, mergeCommit, verdict: landing.verdict,
    ...(watch === "needed" && { watchArgs: [repository, mergeCommit] }) } : { action: "idle" };
}

async function prepare(input, options, reader) {
  if (input.frontier) {
    if (options.previous) input.frontier.previous = JSON.parse(readFileSync(options.previous, "utf8"));
    return queueAction(input, options, reader);
  }
  if (input.delivery) return deliveryAction(input, options, reader);
  if (input.landing) return landingAction(input.landing);
  throw new Error("Expected frontier, delivery or landing observations.");
}

try {
  const { values: options } = parseArgs({ options: {
    help: { type: "boolean" }, github: { type: "boolean" }, "codex-home": { type: "string" },
    previous: { type: "string" }, save: { type: "string" },
  } });
  if (options.help) console.log(help);
  else {
    const home = options["codex-home"];
    if (home && (!isAbsolute(home) || realpathSync(resolve(home, "skills/mmw-mode/scripts/prepare-autopilot.mjs"))
      !== realpathSync(import.meta.filename))) {
      throw new Error("Use the Autopilot command from the same checked Home Repo as the Codex roles.");
    }
    console.log(JSON.stringify(await prepare(JSON.parse(readFileSync(0, "utf8")), options,
      options.github ? githubReader() : undefined)));
  }
} catch (error) {
  console.error(`prepare-autopilot: ${error.stderr?.trim() || error.message}`);
  process.exitCode = 1;
}
