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

function describeScope(scope) {
  const kinds = ["verify", "project-repair", "review-axis"];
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
    if (!["Standards", "Spec", "Tests"].includes(scope.axis)) throw new Error("unknown review axis");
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
  const verifiers = new Set();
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
        if (verifiers.has(launch.verifier)) throw new Error("a new check requires a fresh verifier");
        verifiers.add(launch.verifier);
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

function validateRepair(scope, record, firstFailed) {
  const { checks, repair } = record;
  if (scope.kind === "project-repair" && !repair) throw new Error("project repair requires its allocated repair");
  if (checks.length === 2 && (!firstFailed || !repair?.revision)) {
    throw new Error("second Verify requires a first FAIL and completed repair");
  }
  if (!repair) return;
  if (scope.kind !== "project-repair" && !firstFailed) throw new Error("ordinary repair requires a first FAIL");
  requireText(repair.id, "repair ID");
  requireText(repair.owner, "repair owner");
  const repairCheck = scope.kind === "project-repair" ? checks[0] : checks[1];
  if (repair.revision !== undefined) {
    requireText(repair.revision, "repaired revision");
    requireText(repair.evidence, "repair evidence");
  }
  if (repairCheck && (!repair.revision || (
    repairCheck.at(-1).state !== "never-started" && repairCheck.at(-1).revision !== repair.revision
  ))) {
    throw new Error("repair verification requires the completed repair revision");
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
  const ordinary = scope.kind === "verify";
  const limit = ordinary ? 2 : 1;
  if (!Array.isArray(checks) || checks.length > limit) {
    throw new Error(ordinary ? "ordinary Verify allows at most two checks" : "this scope allows at most one check");
  }
  validateLaunches(checks, scope);
  const launches = checks.flat();
  const verdicts = launches.filter((launch) => launch.state === "published");
  const last = launches.at(-1);
  const firstFailed = checks[0]?.at(-1)?.outcome === "FAIL";
  validateRepair(scope, record, firstFailed);
  const result = {
    scopeKey: original.key,
    next: "launch",
    attempt: checks.length || 1,
    revision: scope.kind === "review-axis" ? scope.reviewedRevision : revision,
    counts: {
      launches: launches.length,
      checks: launches.filter((launch) => startedStates.has(launch.state)).length,
      repairs: repair ? 1 : 0,
    },
    verdicts,
  };
  if (record.pause) return pauseDecision(result, record, record.pause, last);
  const pauseOn = (outcome) => pauseDecision(result, record, { outcome, evidence: last.evidence, revision: last.revision }, last);
  switch (last?.state) {
    case undefined:
      if (repair && repair.revision !== revision) return { ...result, next: "finish-repair" };
      return result;
    case "pending":
      return { ...result, next: "reconcile-launch", launch: last.id };
    case "started":
      return { ...result, next: "wait", verifier: last.verifier };
    case "publication-ready":
      return { ...result, next: "publish-existing", verifier: last.verifier };
    case "never-started":
      if (checks.at(-1).length === 2) return pauseOn("not run");
      if (repair && repair.revision !== revision) return { ...result, next: "finish-repair" };
      return { ...result, next: "retry-launch" };
    case "unknown-start":
    case "interrupted":
      return pauseOn("not run");
  }
  if (last.outcome === "FAIL") {
    if (checks.length === limit) return pauseOn("FAIL");
    if (!repair) return { ...result, next: "repair" };
    if (repair.revision !== revision) return { ...result, next: "finish-repair" };
    return { ...result, attempt: 2 };
  }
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
      console.log("Usage: node verification-limits.mjs < reconciled-record.json");
      console.log("Input: { scope, revision, record }. See ../references/verification-limits.md for the record contract.");
    } else {
      if (args.length) throw new Error("use --help or send the reconciled JSON record on stdin");
      console.log(JSON.stringify(verificationDecision(JSON.parse(readFileSync(0, "utf8")))));
    }
  } catch (error) {
    console.error(`verification-limits: ${error.message}`);
    process.exitCode = 1;
  }
}
