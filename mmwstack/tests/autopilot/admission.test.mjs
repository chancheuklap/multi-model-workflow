import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { planAdmission } from "../../skills/host-dispatch/scripts/admission.mjs";

const id = "https://github.com/fixture/work/issues/10";
const existingPr = "https://github.com/fixture/work/pull/80";
const base = "project/delivery";
const baseSha = "a".repeat(40);
const remoteSha = "b".repeat(40);
const repository = "fixture/work";
const workspace = { repository, headSha: remoteSha, status: "current", id: "worktree-10", branch: "feat/10-delivery", base, baseSha, environment: "local" };
const route = { status: "ready", role: "PR owner", model: "configured-owner", environment: "local" };
const owner = { id, repository, kind: "code", role: "PR owner", environment: "local", branch: workspace.branch, base, route,
  frontier: { ticket: id, status: "eligible", pr: existingPr } };
const ownerFacts = {
  identity: { status: "clear" },
  workspace, branch: { status: "current", sha: remoteSha }, trunk: { status: "current", base, sha: baseSha },
  pulls: { complete: true, items: [{ url: existingPr, state: "OPEN", base, headBranch: workspace.branch, headSha: remoteSha }] },
};
const state = (jobs, overrides = {}) => ({
  jobs, capacity: { free: 3, close: "supported", checkpoint: "unsupported" },
  active: [], records: { [id]: ownerFacts }, ...overrides,
});

const command = fileURLToPath(new URL("../../skills/host-dispatch/scripts/plan-admission.mjs", import.meta.url));
const request = (body, ...args) => spawnSync(process.execPath, [command, ...args], {
  encoding: "utf8", input: JSON.stringify(body),
});

test("the planner CLI lists the request fields and accepted capacity values in help", () => {
  const result = request(undefined, "--help");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /capacity\.free\?.*non-negative safe integer or null/);
  assert.match(result.stdout, /jobs\[\]\.route\?.*object/);
  assert.match(result.stdout, /records.*identity.*object/);
  assert.match(result.stdout, /active\[\]\.occupies\?.*boolean/);
});

test("the planner CLI rejects malformed observations with the field and expected value", async t => {
  for (const [label, body, path, expected] of [
    ["request object", null, "request", "object"],
    ["jobs array", { capacity: {} }, "jobs", "array"],
    ["capacity object", { jobs: [], capacity: [] }, "capacity", "object"],
    ...["3", -1, 1.5, Number.MAX_SAFE_INTEGER + 1].map(free => [
      `free slots ${JSON.stringify(free)}`, state([owner], { capacity: { free, tryUnknown: true } }),
      "capacity.free", "non-negative safe integer or null",
    ]),
    ["close capability", state([owner], { capacity: { free: 0, close: true } }), "capacity.close", "supported"],
    ["unknown-capacity attempt", state([owner], { capacity: { free: null, tryUnknown: "true" } }), "capacity.tryUnknown", "boolean"],
    ["native slot ID", state([owner], { active: [{}] }), "active[0].id", "non-empty string"],
    ["native slot occupancy", state([owner], { active: [{ id: "held", occupies: "true" }] }), "active[0].occupies", "boolean"],
    ["slot checkpoint", state([owner], { active: [{ id: "held", checkpoint: [] }] }), "active[0].checkpoint", "object"],
    ["job kind", state([{ ...owner, kind: "owner" }]), "jobs[0].kind", "code"],
    ["prepared route", state([{ ...owner, route: [] }]), "jobs[0].route", "object"],
    ["route status", state([{ ...owner, route: { ...route, status: "available" } }]), "jobs[0].route.status", "ready"],
    ["record map", state([owner], { records: [] }), "records", "object"],
    ["individual record", state([owner], { records: { [id]: null } }), `records[${JSON.stringify(id)}]`, "object"],
    ["identity state", state([owner], { records: { [id]: { identity: { status: "waiting" } } } }), "identity.status", "unknown"],
    ["identity shutdown", state([owner], { records: { [id]: { identity: { writerStopped: "true" } } } }), "identity.writerStopped", "boolean"],
    ["pull observation", state([owner], { records: { [id]: { ...ownerFacts, pulls: { complete: true, items: [null] } } } }), "pulls.items[0]", "object"],
    ["pull state", state([owner], { records: { [id]: { ...ownerFacts, pulls: { complete: true, items: [{ state: "merged" }] } } } }), "pulls.items[0].state", "MERGED"],
  ]) {
    await t.test(label, () => {
      const result = request(body);
      assert.equal(result.status, 1, JSON.stringify({ output: result.stdout.trim(), error: result.stderr.trim() }));
      assert.equal(result.stdout, "");
      assert.ok(result.stderr.includes(path), result.stderr);
      assert.ok(result.stderr.includes(expected), result.stderr);
      assert.ok(result.stderr.includes("--help"), result.stderr);
    });
  }
});

test("the planner CLI preserves decisions for valid, incomplete, and extended observations", () => {
  const futureRouteField = { variant: "fixture" };
  const routes = { ...route, effort: "high", futureRouteField };
  const launch = state([{ ...owner, route: routes }], {
    futureRequestField: true,
    capacity: { free: 2, futureCapability: "fixture" },
    active: [{ id: "parent", occupies: false, futureSlotField: "fixture" }],
  });
  const read = body => {
    const result = request(body);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, "");
    return JSON.parse(result.stdout);
  };
  assert.deepEqual(read(launch), {
    action: "launch", id, launchKey: id, route: routes, repository, branch: workspace.branch,
    base, baseSha, workspace: workspace.id, environment: "local", pr: existingPr, blockers: [],
  });
  assert.deepEqual(read({ jobs: [], capacity: {} }), { action: "idle", blockers: [] });
  assert.deepEqual(read(state([{ ...owner, route: undefined }])), {
    action: "blocked", blockers: [{ id, code: "route-unconfirmed" }],
  });
  assert.deepEqual(read(state([owner], { records: { [id]: { identity: { status: "unknown" } } } })), {
    action: "blocked", blockers: [{ id, code: "unknown-owner" }],
  });
  const prior = { id: "pinned-reader", state: "settled", resultCollected: true, pinned: true, occupies: true };
  const blocked = read(state([owner], { active: [prior], capacity: { free: null, tryUnknown: true } }));
  assert.deepEqual([blocked.action, blocked.code, blocked.occupying],
    ["report-capacity-blocker", "capacity-unconfirmed", [prior.id]]);
});

test("a lost launch response keeps one writer claim and reuses the existing delivery PR", async t => {
  const calls = [];
  const fixtureOwners = new Map();
  let records = { [id]: { ...ownerFacts } };
  function tick(jobs = [owner, owner]) {
    const decision = planAdmission(state(jobs, { records }));
    if (decision.action === "launch") {
      records = { [id]: { ...ownerFacts, identity: { status: "pending", launchKey: decision.launchKey } } };
      calls.push(["spawn", decision.launchKey, decision.pr, decision.base, decision.workspace]);
      fixtureOwners.set(decision.launchKey, { id: "native-10", workspace: decision.workspace });
    }
    return decision.action === "launch" ? "launch" : decision.blockers?.[0]?.code ?? decision.action;
  }
  const first = await Promise.all([Promise.resolve().then(() => tick()), Promise.resolve().then(() => tick())]);
  assert.deepEqual(first, ["launch", "pending-launch"]);
  assert.equal(tick(), "pending-launch");
  const [assignment] = fixtureOwners.values();
  records[id].identity = { status: "active", ...assignment };
  const resumed = tick();
  assert.equal(resumed, "owner-active");
  assert.deepEqual(calls, [["spawn", id, existingPr, base, workspace.id]]);
  assert.equal(fixtureOwners.size, 1);
  assert.equal(tick([{ ...owner, frontier: { status: "complete" } }]), "frontier-unavailable");
  t.diagnostic(JSON.stringify({ calls, first, resumed }));
});

test("a replacement keeps its environment and scope and requires affirmative shutdown and workspace identity", () => {
  const plan = facts => planAdmission(state([owner], { records: { [id]: { ...ownerFacts, ...facts } } }));
  for (const [fields, code] of [
    [{ identity: { status: "unknown" } }, "unknown-owner"],
    [{ identity: { status: "stopped", writerStopped: true, descendantsStopped: false } }, "shutdown-unconfirmed"],
    [{ workspace: { ...workspace, status: "stale" } }, "workspace-unconfirmed"],
    [{ workspace: { status: "absent" } }, "existing-delivery-needs-workspace"],
    [{ workspace: { ...workspace, id: "" } }, "workspace-identity-mismatch"],
    [{ workspace: { ...workspace, repository: "fixture/unrelated" } }, "workspace-identity-mismatch"],
    [{ workspace: { ...workspace, headSha: baseSha } }, "workspace-head-stale"],
    [{ trunk: { status: "current", sha: baseSha, base: "main" } }, "trunk-unconfirmed"],
    [{ trunk: { status: "stale", sha: baseSha, base } }, "trunk-unconfirmed"],
    [{ pulls: { complete: true, items: [...ownerFacts.pulls.items, { ...ownerFacts.pulls.items[0], url: existingPr + "1" }] } }, "multiple-delivery-prs"],
  ]) assert.equal(plan(fields).blockers[0].code, code);
  const identity = {
    status: "stopped", writerStopped: true, descendantsStopped: true, reconciled: true,
    environment: "local", repository, branch: workspace.branch, base, role: "PR owner", assignmentId: "previous-owner", checkpoint: "retained-checkpoint",
  };
  assert.equal(plan({ identity: { ...identity, environment: "cloud" } }).blockers[0].code, "replacement-scope-mismatch");
  const replacement = plan({ identity });
  assert.notEqual(replacement.launchKey, id);
  assert.deepEqual([replacement.action, replacement.base, replacement.environment, replacement.checkpoint], ["launch", base, "local", "retained-checkpoint"]);
});

test("an authorized cross-host handoff retains the delivery and only launches from its reconciled checkpoint", () => {
  const target = { ...owner, environment: "cloud", route: { ...route, environment: "cloud" } };
  const checkpoint = "https://github.com/fixture/work/issues/10#issuecomment-1";
  const authorization = "https://github.com/fixture/work/issues/10#issuecomment-2";
  const destination = { ...workspace, id: "cloud-10", environment: "cloud" };
  const identity = {
    status: "stopped", writerStopped: true, descendantsStopped: true, reconciled: true,
    environment: "local", repository, branch: workspace.branch, base, role: "PR owner",
    assignmentId: "previous-owner", checkpoint,
    handoff: { environment: "cloud", headSha: remoteSha, branchSha: remoteSha, authorization },
  };
  const plan = (facts = {}, job = target) => planAdmission(state([job], {
    records: { [id]: { ...ownerFacts, identity, workspace: destination, ...facts } },
  }));

  assert.deepEqual(plan(), {
    action: "launch", id, launchKey: `${id}@previous-owner`, route: target.route,
    environment: "cloud", workspace: destination.id, repository, branch: owner.branch,
    base, baseSha, pr: existingPr, checkpoint, blockers: [],
  });
  assert.equal(plan({ identity: { ...identity, status: "active" } }).blockers[0].code, "owner-active");
  assert.equal(plan({ identity: { ...identity, descendantsStopped: false } }).blockers[0].code, "shutdown-unconfirmed");
  assert.equal(plan({ identity: { ...identity, branch: "feat/another-ticket" } }).blockers[0].code, "replacement-scope-mismatch");
  assert.equal(plan({ identity: { ...identity, handoff: undefined } }).blockers[0].code, "replacement-scope-mismatch");
  assert.equal(plan({ identity: { ...identity, handoff: { ...identity.handoff, headSha: undefined } } }).blockers[0].code, "replacement-checkpoint-unconfirmed");
  assert.equal(plan({ identity: { ...identity, handoff: { ...identity.handoff, authorization: " " } } }).blockers[0].code, "replacement-scope-mismatch");
  assert.equal(plan({ workspace }).blockers[0].code, "workspace-identity-mismatch");
  assert.equal(plan({ workspace: { ...destination, headSha: baseSha } }).blockers[0].code, "workspace-head-stale");
  assert.equal(plan({ branch: { status: "current", sha: baseSha } }).blockers[0].code, "pull-request-identity-mismatch");

  const advancedSha = "c".repeat(40);
  const advanced = {
    branch: { status: "current", sha: advancedSha },
    pulls: { complete: true, items: [{ ...ownerFacts.pulls.items[0], headSha: advancedSha }] },
  };
  assert.equal(plan(advanced).blockers[0]?.code, "handoff-branch-changed");
  const reconciled = { ...identity, handoff: { ...identity.handoff, branchSha: advancedSha, headSha: advancedSha } };
  assert.equal(plan({ ...advanced, identity: reconciled }).blockers[0].code, "workspace-head-stale");
  assert.equal(plan({ ...advanced, identity: reconciled, workspace: { ...destination, headSha: advancedSha } }).action, "launch");

  const unpublishedCheckpoint = "d".repeat(40);
  const localEdits = { ...identity, handoff: { ...identity.handoff, headSha: unpublishedCheckpoint } };
  assert.equal(plan({ identity: localEdits, workspace: { ...destination, headSha: unpublishedCheckpoint } }).action, "launch");

  const noRemote = {
    branch: { status: "absent" },
    pulls: { complete: true, items: [] },
  };
  const noPullRequest = { ...target, frontier: { ticket: id, status: "eligible" } };
  assert.equal(plan(noRemote, noPullRequest).blockers[0].code, "handoff-branch-changed");
  const unpublished = { ...identity, handoff: { ...identity.handoff, branchSha: null } };
  assert.equal(plan({ ...noRemote, identity: unpublished }, noPullRequest).action, "launch");

  const pendingHandoff = plan({ identity: { ...identity, status: "pending", launchKey: `${id}@previous-owner` } });
  assert.equal(pendingHandoff.blockers[0].code, "pending-launch");
});

const nested = (id, role, parent, environment = "local", status = "ready") => ({
  id, kind: "nested", role, environment, neededBy: parent,
  route: { status, role, model: `configured-${role}`, environment },
});
const cleanup = nested("cleanup-1", "comment-sicko", "writer-1");
const verification = nested("verify-2", "verifier", "writer-2");
const blockedSlots = [
  { id: "writer-1", state: "waiting", needsDelegate: true },
  { id: "writer-2", state: "waiting", needsDelegate: true },
];
const clearRecords = Object.fromEntries([cleanup.id, verification.id, "unavailable", "unsupported", "cloud-verify"]
  .map(id => [id, { identity: { status: "clear" } }]));

test("returning capacity launches nested work before new owners and trusts only observed release", t => {
  const calls = [];
  const jobs = [owner, cleanup, verification];
  const active = [...blockedSlots.map(slot => ({ ...slot })), { id: "reported-child", state: "settled", resultCollected: true, safeToClose: true }];
  const records = { ...clearRecords, [id]: ownerFacts };
  let capacity = { free: 0, close: "supported", checkpoint: "unsupported" };
  let report;
  const tick = () => planAdmission(state(jobs, { active, records, capacity, reportedBlock: report }));
  const close = tick();
  assert.deepEqual([close.action, close.id], ["close", "reported-child"]);
  calls.push(["close", close.id]);
  active[2].releasePending = true;
  const pending = tick();
  assert.equal(pending.code, "no-completion-route");
  report = pending.key;
  assert.equal(tick().action, "idle");

  active[2].released = true;
  capacity = { ...capacity, free: 2 };
  const first = tick();
  calls.push([first.action, first.id, first.route.model]);
  records[cleanup.id] = { identity: { status: "active" } };
  capacity = { ...capacity, free: 1 };
  const second = tick();
  calls.push([second.action, second.id, second.route.model]);
  records[verification.id] = { identity: { status: "active" } };
  assert.equal(tick().code, "no-completion-route");
  active[0].canFinishWithoutLaunch = true;
  const third = tick();
  calls.push([third.action, third.id, third.route.model]);
  assert.deepEqual(calls, [
    ["close", "reported-child"],
    ["launch", cleanup.id, "configured-comment-sicko"],
    ["launch", verification.id, "configured-verifier"],
    ["launch", id, "configured-owner"],
  ]);
  t.diagnostic(JSON.stringify({ calls, releasePending: pending.code, confirmedFree: 2 }));
});

test("all slots waiting use an observed checkpoint route or report one precise blocker", t => {
  const jobs = [owner, cleanup, verification];
  const records = { ...clearRecords, [id]: ownerFacts };
  const capacity = { free: 0, close: "unsupported", checkpoint: "unsupported" };
  const plan = overrides => planAdmission(state(jobs, { active: blockedSlots, records, capacity, ...overrides }));
  const full = plan({});
  assert.equal(full.action, "report-capacity-blocker");
  assert.deepEqual(full.occupying, ["writer-1", "writer-2"]);
  assert.deepEqual(full.waiting, [cleanup.id, verification.id, id]);
  assert.equal(plan({ reportedBlock: full.key }).action, "idle");

  const handoff = plan({
    capacity: { ...capacity, checkpoint: "supported" },
    active: [{ ...blockedSlots[0], checkpoint: { verified: true, releasesSlot: true, reference: "retained-record" } }, blockedSlots[1]],
  });
  assert.deepEqual([handoff.action, handoff.id, handoff.checkpoint], ["checkpoint-handoff", "writer-1", "retained-record"]);
  const waiting = plan({ active: [{ ...blockedSlots[0], canFinishWithoutLaunch: true }, blockedSlots[1]] });
  assert.equal(waiting.action, "wait-for-progress");
  t.diagnostic(JSON.stringify({ full, handoff, repeated: "idle", running: waiting.action }));
});

test("a host without close can make one supported attempt and report unavailable routes separately", t => {
  const cloud = nested("cloud-verify", "verifier", "cloud-owner", "cloud");
  const unavailable = nested("unavailable", "verifier", "cloud-owner", "cloud", "unavailable-model");
  const unsupported = nested("unsupported", "comment-sicko", "cloud-owner", "cloud", "unsupported");
  const jobs = [unavailable, unsupported, cloud];
  const active = [{ id: "cloud-owner", state: "waiting", needsDelegate: true },
    { id: "reported", state: "settled", resultCollected: true, safeToClose: true }];
  const capacity = { free: null, close: "unsupported", checkpoint: "unsupported", tryUnknown: true };
  const plan = overrides => planAdmission(state(jobs, { active, records: clearRecords, capacity, ...overrides }));
  const dispatch = plan({});
  assert.deepEqual([dispatch.action, dispatch.id, dispatch.environment, dispatch.route.model],
    ["launch", cloud.id, "cloud", "configured-verifier"]);
  assert.deepEqual(dispatch.blockers.map(b => b.code), ["unavailable-model", "unsupported-route"]);
  const full = plan({ capacity: { ...capacity, free: 0 } });
  assert.equal(full.code, "no-completion-route");
  assert.equal(plan({ capacity: { ...capacity, free: 0 }, reportedBlock: full.key }).action, "idle");
  assert.equal(plan({ capacity: { ...capacity, tryUnknown: false, canObserve: true } }).action, "observe-capacity");
  t.diagnostic(JSON.stringify({ dispatch, observedFull: full.code, closeCalls: [] }));
});


test("a fresh code assignment uses the current isolated base and read-only work uses its own route", () => {
  const fresh = { ...owner, frontier: { ticket: id, status: "eligible" } };
  const facts = { ...ownerFacts, branch: { status: "absent" }, pulls: { items: [], complete: true } };
  const plan = workspace => planAdmission(state([fresh], { records: { [id]: { ...facts, workspace } } }));
  assert.deepEqual(plan({ status: "absent" }), {
    action: "prepare-workspace", id, environment: "local", repository, base, baseSha, branch: owner.branch, blockers: [],
  });
  assert.equal(plan({ ...workspace, headSha: remoteSha }).blockers[0].code, "workspace-base-stale");
  assert.equal(plan({ ...workspace, headSha: baseSha }).action, "launch");
  const readId = "https://github.com/fixture/work/issues/44";
  const readOnly = {
    id: readId, kind: "read-only", role: "reader", environment: "local",
    route: { status: "ready", role: "reader", environment: "local" },
    frontier: { ticket: readId, status: "eligible", action: "assign-read-only" },
  };
  const read = planAdmission(state([readOnly], { records: { [readId]: { identity: { status: "clear" } } } }));
  assert.equal(read.action, "launch");
  assert.equal(read.route.role, "reader");
  assert.equal(read.pr, undefined);
});

test("a fresh capacity event can attempt the first owner when free slots are unknown", () => {
  const capacity = { free: null, close: "unsupported", checkpoint: "unsupported", tryUnknown: true };
  const plan = overrides => planAdmission(state([owner], { capacity, ...overrides }));
  assert.equal(plan({}).action, "launch");
  assert.equal(plan({ capacity: { ...capacity, tryUnknown: false } }).code, "capacity-unconfirmed");
  assert.equal(plan({ active: [{ id: "unsettled-writer", state: "waiting", needsDelegate: true }] }).code, "capacity-unconfirmed");
  const unresolved = { identity: { status: "pending", launchKey: "pending-other-scope" } };
  assert.equal(plan({ records: { [id]: ownerFacts, "pending-other-scope": unresolved } }).code, "capacity-unconfirmed");
});

test("an outstanding claim prevents another ticket from using the same remote branch from a different workspace", () => {
  const other = "https://github.com/fixture/work/issues/20";
  const claim = { status: "pending", launchKey: other, repository, branch: owner.branch };
  const remoteClaim = { identity: claim, workspace: { ...workspace, id: "isolated-20" } };
  const plan = record => planAdmission(state([owner], {
    records: { [id]: ownerFacts, [other]: record },
  }));
  assert.deepEqual(plan(remoteClaim).blockers, [{ id, code: "branch-occupied" }]);
  assert.deepEqual(plan({ identity: claim }).blockers, [{ id, code: "branch-occupied" }]);
  assert.equal(plan({ identity: { ...claim, repository: "fixture/other" } }).action, "launch");
});

test("pickup retains a known branch claim until shutdown and outstanding writes are reconciled", () => {
  const previous = "https://github.com/fixture/work/issues/20";
  const previousWorkspace = { ...workspace, id: "isolated-20" };
  const plan = (identity, capacity = { free: 2 }) => planAdmission(state([owner], {
    capacity, records: { [id]: ownerFacts, [previous]: { identity, workspace: previousWorkspace } },
  }));
  const assertOccupied = (decision, input) => {
    assert.equal(decision.action, "blocked", input);
    assert.deepEqual(decision.blockers, [{ id, code: "branch-occupied" }], input);
  };
  const stopped = { status: "stopped", writerStopped: true, descendantsStopped: true, reconciled: true };
  for (const identity of [
    undefined,
    { status: "unknown" },
    { ...stopped, writerStopped: false },
    { ...stopped, descendantsStopped: false },
    { ...stopped, descendantsStopped: undefined },
    { ...stopped, reconciled: false },
  ]) assertOccupied(plan(identity), JSON.stringify(identity));
  assertOccupied(plan({ status: "unknown" }, { free: null, tryUnknown: true }), "unknown writer and slot count");
  assertOccupied(plan({ status: "unknown", repository, branch: "feat/different" }),
    "native and workspace branch records disagree");
  assert.equal(plan({ status: "clear" }).action, "launch");
  assert.equal(plan(stopped).action, "launch");

  const slot = { id: "old-native-id", repository, branch: owner.branch, workspace: previousWorkspace.id };
  const native = facts => planAdmission(state([owner], { active: [{ ...slot, ...facts }] }));
  for (const facts of [
    { released: true },
    { writerStopped: true },
    { released: true, ...stopped, descendantsStopped: false },
    { released: true, ...stopped, reconciled: false },
  ]) assertOccupied(native(facts), JSON.stringify(facts));
  assert.equal(native(stopped).action, "launch");
});

test("pickup preserves a route to verification while a prior assignment remains unresolved", t => {
  const priorTicket = "https://github.com/fixture/work/issues/11";
  const priorId = "previous-native-owner";
  const priorBranch = "feat/11-delivery";
  const intake = { free: null, close: "unsupported", checkpoint: "unsupported", tryUnknown: true };
  const priorIdentity = { status: "unknown", assignmentId: priorId, repository, branch: priorBranch };
  const records = { [id]: ownerFacts, [priorTicket]: { identity: priorIdentity }, ...clearRecords };
  const plan = overrides => planAdmission(state([owner], { capacity: intake, records, ...overrides }));
  const resumed = plan({});
  assert.deepEqual([resumed.action, resumed.code, resumed.outstanding],
    ["report-capacity-blocker", "capacity-unconfirmed", [priorTicket]]);
  assert.equal(plan({ reportedBlock: resumed.key }).action, "idle");

  const oneFree = { ...intake, free: 1 };
  assert.equal(plan({ capacity: oneFree }).code, "no-completion-route");
  assert.equal(plan({ capacity: { ...intake, free: 2 } }).action, "launch");
  const verify = nested("verify-restored", "verifier", priorId);
  const observed = [{ id: priorId, state: "waiting", needsDelegate: true, repository, branch: priorBranch }];
  const priority = plan({
    jobs: [owner, verify], active: observed, capacity: oneFree,
    records: { ...records, [verify.id]: { identity: { status: "clear" } } },
  });
  assert.deepEqual([priority.action, priority.id], ["launch", verify.id]);

  const facts = { ...priorIdentity, status: "stopped", writerStopped: true, descendantsStopped: true, reconciled: true };
  const cleared = plan({ records: { ...records, [priorTicket]: { identity: facts } },
    active: [{ ...observed[0], ...facts, released: true }] });
  assert.equal(cleared.action, "launch");
  assert.equal(plan({ records: { [id]: ownerFacts },
    active: [{ ...observed[0], released: true }] }).code, "capacity-unconfirmed");
  t.diagnostic(JSON.stringify({
    resumed: resumed.action, reportedAssignments: resumed.outstanding, observedOneFree: "defer-owner",
    neededVerifier: priority.id, afterReconciliation: cleared.action,
  }));
});

test("observed release of settled work precedes a new owner and forecast handoffs give no launch credit", () => {
  const settled = { id: "settled-child", state: "settled", resultCollected: true, safeToClose: true };
  const closing = planAdmission(state([owner], { active: [settled] }));
  assert.deepEqual([closing.action, closing.id], ["close", settled.id]);

  const speculative = planAdmission(state([{ ...owner, canCheckpointToRelease: true }], {
    capacity: { free: 1, close: "unsupported", checkpoint: "supported" },
  }));
  assert.equal(speculative.code, "no-completion-route");
});

test("settled work on a host without close leaves the next eligible native attempt available", () => {
  const capacity = { free: null, close: "unsupported", checkpoint: "unsupported", tryUnknown: true };
  const collected = { id: "finished-reader", state: "settled", resultCollected: true };
  assert.equal(planAdmission(state([owner], { active: [collected], capacity })).action, "launch");
  const writer = { ...collected, workspace: "prior-workspace", repository, branch: "feat/other" };
  assert.equal(planAdmission(state([owner], { active: [writer], capacity })).code, "capacity-unconfirmed");

  const staleProgress = { ...writer, canFinishWithoutLaunch: true };
  const full = planAdmission(state([owner], { active: [staleProgress],
    capacity: { ...capacity, free: 0 } }));
  assert.equal(full.action, "report-capacity-blocker");
});


test("a pinned reader still occupies its slot after its result is collected", () => {
  const capacity = { free: null, close: "supported", checkpoint: "unsupported", tryUnknown: true };
  const held = { id: "pinned-reader", state: "settled", safeToClose: true, resultCollected: true, pinned: true, occupies: true };
  const plan = (active, free = null) => planAdmission(state([owner], { active, capacity: { ...capacity, free } }));

  const unknown = plan([held]);
  assert.deepEqual([unknown.action, unknown.code, unknown.occupying],
    ["report-capacity-blocker", "capacity-unconfirmed", [held.id]]);
  assert.equal(plan([held], 1).code, "no-completion-route");
  assert.equal(plan([held], 2).action, "launch");
  const reader = {
    id: "independent-reader", kind: "read-only", role: "reader", environment: "local",
    route: { status: "ready", role: "reader", environment: "local" },
    frontier: { ticket: "independent-reader", status: "eligible", action: "assign-read-only" },
  };
  const reading = planAdmission(state([owner, reader], {
    active: [held], capacity: { ...capacity, free: 1 },
    records: { ...state([owner]).records, [reader.id]: { identity: { status: "clear" } } },
  }));
  assert.deepEqual([reading.action, reading.id], ["launch", reader.id]);
  const unpinned = plan([{ ...held, pinned: false }]);
  assert.deepEqual([unpinned.action, unpinned.id], ["close", held.id]);
  assert.equal(plan([{ ...held, released: true }]).action, "launch");
  assert.equal(plan([]).action, "launch");
});
