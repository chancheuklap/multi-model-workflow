const oid = /^[a-f0-9]{40}$/i;
const missing = (id, code) => ({ id, code });

function routeProblem(job) {
  if (!job.route || job.route.role !== job.role || job.route.environment !== job.environment
      || !["local", "cloud"].includes(job.environment)) return "route-unconfirmed";
  if (job.route.status === "unavailable-model") return "unavailable-model";
  if (job.route.status === "unsupported") return "unsupported-route";
  if (job.route.status !== "ready") return "route-unconfirmed";
}

function shutdownConfirmed(identity) {
  return identity.writerStopped === true && identity.descendantsStopped === true && identity.reconciled === true;
}

function retainsAssignment({ identity, workspace }) {
  if (identity?.status === "clear" || (identity?.status === "stopped" && shutdownConfirmed(identity))) return false;
  return Boolean(identity || workspace?.id || workspace?.branch);
}

function codeAdmission(job, facts) {
  if (job.frontier?.ticket !== job.id || job.frontier.status !== "eligible") return "frontier-unavailable";
  if (job.role !== "PR owner" || !job.repository || !job.base || !job.branch || job.branch === job.base) return "delivery-scope-unconfirmed";
  const { identity, trunk, branch, workspace, pulls } = facts ?? {};
  if (identity?.status === "pending") return "pending-launch";
  if (identity?.status === "active") return "owner-active";
  if (!["clear", "stopped"].includes(identity?.status)) return "unknown-owner";
  const replacing = identity.status === "stopped";
  const transferring = replacing && identity.environment !== job.environment;
  if (replacing) {
    if (!shutdownConfirmed(identity)) return "shutdown-unconfirmed";
    if (["repository", "branch", "base", "role"].some(key => identity[key] !== job[key])) return "replacement-scope-mismatch";
    if (transferring) {
      const handoff = identity.handoff;
      if (!["local", "cloud"].includes(identity.environment) || handoff?.environment !== job.environment
          || typeof handoff.authorization !== "string" || !handoff.authorization.trim()) return "replacement-scope-mismatch";
      if (!oid.test(handoff.headSha)) return "replacement-checkpoint-unconfirmed";
    }
    if (!identity.checkpoint || !identity.assignmentId) return "replacement-checkpoint-unconfirmed";
  }
  if (trunk?.status !== "current" || trunk.base !== job.base || !oid.test(trunk.sha)) return "trunk-unconfirmed";
  if (!["current", "absent"].includes(branch?.status)
      || (branch.status === "current" && !oid.test(branch.sha))) return "branch-unconfirmed";
  if (pulls?.complete !== true || !Array.isArray(pulls.items)) return "pull-requests-unconfirmed";
  if (pulls.items.some(pr => pr.state === "MERGED")) return "delivery-already-merged";
  const open = [...new Map(pulls.items.filter(pr => pr.state === "OPEN").map(pr => [pr.url, pr])).values()];
  if (open.length > 1) return "multiple-delivery-prs";
  const pr = open[0];
  if (job.frontier.pr && pr?.url !== job.frontier.pr) return "pull-request-changed";
  if (pr && (!pr.url?.toLowerCase().startsWith(`https://github.com/${job.repository.toLowerCase()}/pull/`)
      || pr.base !== job.base || pr.headBranch !== job.branch
      || branch.status !== "current" || pr.headSha !== branch.sha || !pr.url)) return "pull-request-identity-mismatch";
  if (workspace?.status === "absent") {
    if (pr || replacing || branch.status !== "absent") return "existing-delivery-needs-workspace";
    return { action: "prepare-workspace", id: job.id, environment: job.environment, repository: job.repository, base: job.base, baseSha: trunk.sha, branch: job.branch };
  }
  if (workspace?.status !== "current") return "workspace-unconfirmed";
  if (!workspace.id || !oid.test(workspace.headSha)
      || ["environment", "repository", "base", "branch"].some(key => workspace[key] !== job[key])) {
    return "workspace-identity-mismatch";
  }
  if (transferring) {
    const branchSha = branch.status === "current" ? branch.sha : null;
    if (identity.handoff.branchSha !== branchSha) return "handoff-branch-changed";
    if (workspace.headSha !== identity.handoff.headSha) return "workspace-head-stale";
  }
  if (!replacing && branch.status === "absent" && workspace.headSha !== trunk.sha) return "workspace-base-stale";
  if (!replacing && branch.status === "current") {
    if (!pr) return "existing-branch-needs-reconciliation";
    if (workspace.headSha !== branch.sha) return "workspace-head-stale";
  }
  return {
    action: "launch", id: job.id, launchKey: replacing ? `${job.id}@${identity.assignmentId}` : job.id,
    route: job.route, environment: job.environment, workspace: workspace.id, repository: job.repository,
    branch: job.branch, base: job.base, baseSha: trunk.sha,
    ...(pr && { pr: pr.url }), ...(replacing && { checkpoint: identity.checkpoint }),
  };
}

function branchMatches(job, repository, branch) {
  return job.repository.toLowerCase() === repository?.toLowerCase() && job.branch === branch;
}

function candidate(job, records, active, claims) {
  const route = routeProblem(job);
  if (route) return route;
  if (job.kind === "code") {
    const code = codeAdmission(job, records[job.id]);
    if (typeof code === "string") return code;
    const otherClaims = claims.filter(claim => claim.ticket !== job.id);
    if (otherClaims.some(claim => branchMatches(job, claim.repository, claim.branch))) return "branch-occupied";
    if (code.workspace && otherClaims.some(claim => claim.workspace === code.workspace)) return "workspace-occupied";
    return code;
  }
  if (job.kind === "verification") {
    if (job.role !== "verifier" || !job.launchKey) return "verification-scope-unconfirmed";
    return { action: "launch", id: job.id, launchKey: job.launchKey, route: job.route, environment: job.environment };
  }
  if (job.kind === "read-only" && (job.role === "PR owner" || job.frontier?.ticket !== job.id
      || job.frontier.status !== "eligible" || job.frontier.action !== "assign-read-only")) return "frontier-unavailable";
  if (job.kind === "nested" && !active.some(slot => slot.id === job.neededBy)) return "parent-assignment-unconfirmed";
  if (!["nested", "read-only"].includes(job.kind)) return "assignment-kind-unconfirmed";
  const record = records[job.id]?.identity?.status;
  if (record === "pending") return "pending-launch";
  if (record === "active") return "owner-active";
  if (record !== "clear") return "unknown-owner";
  return { action: "launch", id: job.id, launchKey: job.id, route: job.route, environment: job.environment };
}

function settled(slot) {
  return slot.state === "settled" && slot.resultCollected === true && slot.safeToClose === true;
}

function releaseSlot(active, capacity) {
  const releasable = active.find(slot => settled(slot) && !slot.pinned && !slot.releasePending);
  if (capacity.close === "supported" && releasable) return { action: "close", id: releasable.id };
  const handoff = active.find(slot => slot.state === "waiting"
    && slot.needsDelegate === true && slot.canFinishWithoutLaunch !== true
    && slot.checkpoint?.verified === true && slot.checkpoint.reference
    && slot.checkpoint.releasesSlot === true && !slot.pinned && !slot.releasePending);
  if (capacity.checkpoint === "supported" && handoff) {
    return { action: "checkpoint-handoff", id: handoff.id, checkpoint: handoff.checkpoint.reference };
  }
}

export function planAdmission({ jobs, capacity, active = [], records = {}, reportedBlock }) {
  const activeSlots = active.filter(slot => slot.released !== true);
  const slotHolders = activeSlots.filter(slot => slot.occupies !== false);
  const retained = Object.entries(records).filter(([, record]) => retainsAssignment(record));
  const nativeClaims = active.filter(slot => !shutdownConfirmed(slot) && (slot.branch || slot.workspace));
  const claims = [
    ...nativeClaims,
    ...retained.flatMap(([ticket, { identity, workspace }]) => [
      { ticket, repository: identity?.repository ?? workspace?.repository, branch: identity?.branch, workspace: identity?.workspace },
      { ticket, repository: workspace?.repository ?? identity?.repository, branch: workspace?.branch, workspace: workspace?.id },
    ]),
  ];
  const hasUnfinishedWork = retained.length > 0 || nativeClaims.length > 0
    || slotHolders.some(slot => slot.state !== "settled" || slot.resultCollected !== true);
  const hasOutstandingWork = hasUnfinishedWork || slotHolders.some(slot => slot.occupies === true);
  const seen = new Set();
  const blockers = [];
  const needed = [];
  const newWork = [];
  for (const job of jobs) {
    if (!job.id || seen.has(job.id)) continue;
    seen.add(job.id);
    const choice = candidate(job, records, activeSlots, claims);
    if (typeof choice === "string") blockers.push(missing(job.id, choice));
    else if (["nested", "verification"].includes(job.kind)) needed.push(choice);
    else newWork.push({ job, choice });
  }

  const free = Number.isSafeInteger(capacity.free) && capacity.free >= 0 ? capacity.free : null;
  const mayAttempt = free > 0 || (free === null && capacity.tryUnknown === true);
  if (mayAttempt && needed.length) return { ...needed[0], blockers };

  const release = releaseSlot(slotHolders, capacity);
  if (release?.action === "close") return { ...release, blockers };
  if (!needed.length && !newWork.length) return { action: blockers.length ? "blocked" : "idle", blockers };

  const canFinish = slotHolders.some(slot => slot.state !== "settled" && slot.canFinishWithoutLaunch === true);
  const roomForOwner = free === null ? !hasOutstandingWork : free > 1 || canFinish;
  if (mayAttempt) {
    const next = newWork.find(({ job }) => roomForOwner ||
      (job.kind === "read-only" && free > 0 && !hasUnfinishedWork));
    if (next) return { ...next.choice, blockers };
  }

  if (release) return { ...release, blockers };
  if (free === null && capacity.canObserve === true) return { action: "observe-capacity", blockers };
  if (canFinish) return { action: "wait-for-progress", blockers };

  const waiting = [...needed.map(choice => choice.id), ...newWork.map(({ job }) => job.id)];
  const occupying = slotHolders.map(slot => slot.id).sort();
  const occupiedIds = new Set(occupying);
  const outstanding = [...new Set([
    ...retained.filter(([, { identity }]) => !occupiedIds.has(identity?.assignmentId)).map(([id]) => id),
    ...nativeClaims.map(slot => slot.id).filter(id => !occupiedIds.has(id)),
  ])].sort();
  const code = free === null ? "capacity-unconfirmed" : "no-completion-route";
  const key = JSON.stringify([code, free, capacity.close, capacity.checkpoint, waiting, occupying, outstanding]);
  if (reportedBlock === key) return { action: "idle", blockers };
  return { action: "report-capacity-blocker", code, key, waiting, occupying, outstanding, blockers };
}
