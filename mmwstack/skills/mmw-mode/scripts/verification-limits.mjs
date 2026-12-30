#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const startedStates = new Set(["started", "publication-ready", "published", "interrupted"]);
const launchStates = new Set(["pending", "never-started", "unknown-start", ...startedStates]);
const verdictOutcomes = new Set(["PASS", "PASS+NOTES", "FAIL"]);

function requireText(value, field) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${field} is required`);
  return value;
}

const kinds = ["verify", "project-repair", "review-axis"];
const axes = ["Standards", "Spec", "Tests"];

function describeScope(scope) {
  if (!kinds.includes(scope?.kind)) throw new Error("unknown verification scope kind");
  const identity = [
    requireText(scope.repository, "original repository").toLowerCase(),
    requireText(scope.assignment, "original assignment"),
    requireText(scope.outcome, "agreed outcome"),
    scope.kind,
  ];
  const binding = [requireText(scope.criteria, "original criteria reference")];
  if (scope.kind !== "verify") {
    binding.push(requireText(scope.project, "reviewed project"), requireText(scope.reviewedRevision, "reviewed revision"));
  }
  if (scope.kind === "review-axis") {
    if (!axes.includes(scope.axis)) throw new Error("unknown review axis");
    identity.push(scope.axis);
  }
  if (scope.kind === "project-repair") {
    if (!Array.isArray(scope.findings) || !scope.findings.length) throw new Error("original findings are required");
    binding.push([...new Set(scope.findings.map((finding) => requireText(finding, "original finding")))].sort());
  }
  return { key: JSON.stringify(identity), binding: JSON.stringify(binding) };
}

function validateLaunches(checks, scope) {
  const launchIds = new Set();
  for (const launches of checks) {
    if (!Array.isArray(launches) || !launches.length || launches.length > 2) {
      throw new Error("each check has one launch and at most one retry");
    }
    if (launches.length === 2 && launches[0].state !== "never-started") {
      throw new Error("a launch retry requires proof the original could not start");
    }
    for (const launch of launches) {
      requireText(launch.id, "launch ID");
      requireText(launch.owner, "launch owner");
      requireText(launch.revision, "launch revision");
      if (!launchStates.has(launch.state)) throw new Error("unknown launch state");
      if (launchIds.has(launch.id)) throw new Error("duplicate launch ID");
      launchIds.add(launch.id);
      if (launch.state !== "pending") requireText(launch.evidence, "launch evidence");
      if (startedStates.has(launch.state)) {
        requireText(launch.verifier, "started verifier identity");
        if (launch.verifier === launch.owner) throw new Error("Use an independent verifier distinct from the assignment owner");
      }
      if (scope.kind === "review-axis" && launch.revision !== scope.reviewedRevision) {
        throw new Error("review axis must check the originally reviewed revision");
      }
      const validOutcome = scope.kind === "review-axis" ? launch.outcome === "reviewed" : verdictOutcomes.has(launch.outcome);
      if (launch.state === "published" && !validOutcome) {
        throw new Error("invalid published outcome");
      }
      if (launch.state !== "published" && launch.outcome !== undefined) {
        throw new Error("an outcome requires independent publication");
      }
    }
  }
}

function validateRepair(scope, { repair }, last) {
  const project = scope.kind === "project-repair";
  if (project && repair?.id !== scope.project) throw new Error("project repair requires its allocated repair");
  if (!repair) return;
  requireText(repair.id, "repair ID");
  requireText(repair.owner, "repair owner");
  if (!project && (last?.outcome !== "FAIL" || last.owner !== repair.owner)) {
    throw new Error("ordinary repair requires the assigned owner's published FAIL");
  }
  if (repair.revision === undefined && repair.evidence === undefined) return;
  requireText(repair.revision, "repaired revision");
  requireText(repair.evidence, "repair evidence");
  if (repair.revision === (project ? scope.reviewedRevision : last.revision)
      || repair.evidence === (project ? scope.project : last.evidence)) {
    throw new Error("repair needs a new revision and distinct evidence");
  }
}

function pauseDecision(result, record, pause, launch) {
  if (!["not run", "FAIL", "invalidated-pass"].includes(pause.outcome)) throw new Error("unknown pause outcome");
  requireText(pause.revision, "pause revision");
  requireText(pause.evidence, "pause evidence");
  const next = record.escalationEvidence === undefined ? "escalate" : "paused";
  if (next === "paused") requireText(record.escalationEvidence, "escalation receipt");
  const decision = { ...result, next, pause: { ...pause, id: result.scopeKey } };
  if (launch?.state === "publication-ready") decision.recoverPublication = launch.verifier;
  return decision;
}

export function verificationDecision({ scope, revision, record }) {
  requireText(revision, "current revision");
  const original = describeScope(scope);
  const saved = describeScope(record?.scope);
  if (original.key !== saved.key || original.binding !== saved.binding) throw new Error("record does not match original scope");
  const { checks, repair, carriedVerdict } = record;
  if (!Array.isArray(checks) || checks.length > 1) throw new Error("this scope allows at most one check");
  if (scope.kind === "project-repair" && checks.length) throw new Error("project repair cannot reopen review");
  validateLaunches(checks, scope);
  const launches = checks.flat();
  const verdicts = launches.filter((launch) => launch.state === "published");
  const last = launches.at(-1);
  validateRepair(scope, record, last);
  const result = {
    scopeKey: original.key,
    next: "launch",
    attempt: 1,
    revision: scope.kind === "review-axis" ? scope.reviewedRevision : revision,
    counts: {
      launches: launches.length,
      checks: launches.filter((launch) => startedStates.has(launch.state)).length,
      repairs: repair ? 1 : 0,
    },
    verdicts,
  };
  if (record.pause) return pauseDecision(result, record, record.pause, last);
  if (repair) return repair.revision === revision
    ? { ...result, next: "use-repair", mergeEvidence: repair.evidence }
    : { ...result, next: "finish-repair" };
  const pauseOn = (outcome) => pauseDecision(result, record, { outcome, evidence: last.evidence, revision: last.revision }, last);
  switch (last?.state) {
    case undefined:
      return result;
    case "pending":
      return { ...result, next: "reconcile-launch", launch: last.id };
    case "started":
      return { ...result, next: "wait", verifier: last.verifier };
    case "publication-ready":
      return { ...result, next: "publish-existing", verifier: last.verifier };
    case "never-started":
      if (checks.at(-1).length === 2) return pauseOn("not run");
      return { ...result, next: "retry-launch" };
    case "unknown-start":
    case "interrupted":
      return pauseOn("not run");
  }
  if (last.outcome === "FAIL") return { ...result, next: "repair" };
  if (scope.kind === "review-axis") return { ...result, next: "use-review" };
  if (last.revision === revision) {
    return { ...result, next: "use-verdict", mergeEvidence: last.evidence };
  }
  if (carriedVerdict?.revision === revision) {
    if (carriedVerdict.verdictEvidence !== last.evidence) throw new Error("carried evidence must name the published verdict");
    return { ...result, next: "use-verdict", mergeEvidence: requireText(carriedVerdict.evidence, "carried evidence") };
  }
  return { ...result, next: "reconcile-passed-revision" };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    if (args.length === 1 && args[0] === "--help") {
      console.log(`Usage: node verification-limits.mjs < reconciled-record.json
Input: { scope, revision, record }. Use the current candidate revision and the original record.scope.
scope: repository (owner/repo), assignment, outcome, criteria, kind (${kinds.join("|")}).
  Project repairs and review axes require project and reviewedRevision.
  Include findings (original references) for a repair or axis (${axes.join("|")}) for a review.
record.checks: [] for confirmed new or project repair, [[launch]] or [[nonStart, retry]] otherwise.
  Each launch: id, owner, revision, state (${[...launchStates].join("|")}).
  Include evidence except for pending. A never-started launch needs proof it cannot still start.
  Include independent verifier identity for ${[...startedStates].join(", ")}.
  Only published includes outcome (${[...verdictOutcomes].join("|")}, or reviewed for an axis).
record.repair: id, owner, then revision and evidence together on resolution. Project repair id is project.
record.pause: retain returned id, outcome, revision and evidence. Add record.escalationEvidence after delivery.
record.carriedVerdict: revision, verdictEvidence (original publication), evidence (accepted carry).

Read next. launch or retry-launch permits a reservation. reconcile-launch, wait and publish-existing
retain the original assignment. repair allocates once, finish-repair continues that allocation.
use-verdict and use-repair provide mergeEvidence. use-review returns the original report in verdicts.
reconcile-passed-revision needs accepted carry or a pause. Record escalate and deliver once.
paused retains that receipt. recoverPublication permits the original publication without lifting a pause.
counts.launches includes reservations. counts.checks counts actual starts. Reconcile rejected inputs
before acting. The caller verifies evidence and saves decisions. This command performs no writes.`);
    } else {
      if (args.length) throw new Error("use --help or send the reconciled JSON record on stdin");
      console.log(JSON.stringify(verificationDecision(JSON.parse(readFileSync(0, "utf8")))));
    }
  } catch (error) {
    console.error(`verification-limits: ${error.message}`);
    process.exitCode = 1;
  }
}
