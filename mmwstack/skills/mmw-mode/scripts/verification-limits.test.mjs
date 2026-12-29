import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { verificationDecision } from "./verification-limits.mjs";

const ticket = {
  repository: "example/workflow",
  assignment: "https://github.com/example/workflow/issues/41",
  outcome: "Delivery against the agreed acceptance criteria",
  kind: "verify",
  criteria: "https://github.com/example/workflow/issues/41#acceptance-criteria",
};

function decide(record = {}, revision = "head-1", scope = ticket) {
  return verificationDecision({ scope, revision, record: { scope, checks: [], ...record } });
}

function launch(id, state, details = {}) {
  return { id, state, owner: "owner-1", revision: "head-1", ...details };
}

function verdict(outcome, revision = "head-1", id = "1") {
  return launch(`launch-${id}`, "published", {
    revision,
    verifier: `verifier-${id}`,
    outcome,
    evidence: `https://github.com/example/workflow/pull/81#issuecomment-${id}`,
  });
}

test("an owner's own publication cannot authorize its delivery", () => {
  const own = { ...verdict("PASS"), verifier: "owner-1" };
  assert.throws(() => decide({ checks: [[own]] }), /independent verifier/);
});

for (const outcome of ["PASS", "PASS+NOTES"]) {
  test(`a first ${outcome} ends Verify and preserves the published evidence`, () => {
    assert.equal(decide().next, "launch");
    const first = verdict(outcome);
    const result = decide({ checks: [[first]] });
    assert.equal(result.next, "use-verdict");
    assert.deepEqual(result.counts, { launches: 1, checks: 1, repairs: 0 });
    assert.equal(result.verdicts[0].evidence, first.evidence);
    assert.equal(result.mergeEvidence, first.evidence);
    assert.throws(() => decide({ checks: [[first], [verdict("PASS", "head-2", "2")]] }), /first FAIL and completed repair/);
  });
}

const repair = { id: "repair-1", owner: "owner-1", revision: "head-2", evidence: "repair-checks" };

for (const outcome of ["PASS", "FAIL"]) {
  test(`a first FAIL allows one repair followed by ${outcome}`, () => {
    const first = verdict("FAIL");
    assert.equal(decide({ checks: [[first]] }).next, "repair");
    assert.equal(decide({ checks: [[first]], repair: { id: repair.id, owner: repair.owner } }).next, "finish-repair");
    assert.equal(decide({ checks: [[first]], repair }, "head-2").next, "launch");
    const second = verdict(outcome, "head-2", "2");
    const record = { checks: [[first], [second]], repair };
    const result = decide(record, "head-2");
    assert.deepEqual(result.counts, { launches: 2, checks: 2, repairs: 1 });
    assert.deepEqual(result.verdicts.map((publication) => publication.outcome), ["FAIL", outcome]);
    assert.equal(result.next, outcome === "PASS" ? "use-verdict" : "escalate");
    assert.throws(() => decide({ ...record, checks: [...record.checks, [verdict("PASS", "head-3", "3")]] }), /at most two/);
    if (outcome === "FAIL") {
      assert.equal(result.pause.evidence, second.evidence);
      assert.equal(result.mergeEvidence, undefined);
      const acknowledged = { ...record, escalationEvidence: "coordinator-receipt" };
      assert.equal(decide(acknowledged, "head-3").next, "paused");
    }
  });
}

test("only a launch proven unable to start allows one retry and spends no actual check", () => {
  const pending = launch("launch-1", "pending");
  const missed = { ...pending, state: "never-started", evidence: "native-launch-proof" };
  const retry = launch("launch-2", "pending");
  assert.equal(decide({ checks: [[pending]] }).next, "reconcile-launch");
  assert.throws(() => decide({ checks: [[pending, retry]] }), /could not start/);
  assert.throws(() => decide({ checks: [[{ ...missed, evidence: undefined }]] }), /evidence/);
  const result = decide({ checks: [[missed]] });
  assert.equal(result.next, "retry-launch");
  assert.deepEqual(result.counts, { launches: 1, checks: 0, repairs: 0 });
  const passed = decide({ checks: [[missed, verdict("PASS", "head-1", "2")]] });
  assert.deepEqual(passed.counts, { launches: 2, checks: 1, repairs: 0 });
  assert.equal(passed.next, "use-verdict");
  const exhausted = decide({ checks: [[missed, { ...missed, id: retry.id }]] });
  assert.equal(exhausted.next, "escalate");
  assert.equal(exhausted.pause.outcome, "not run");
  assert.deepEqual(exhausted.counts, { launches: 2, checks: 0, repairs: 0 });
});

test("an interrupted check spends its opportunity and an uncertain start cannot be replaced", () => {
  for (const state of ["interrupted", "unknown-start"]) {
    const stopped = launch("launch-1", state, {
      verifier: state === "interrupted" ? "verifier-1" : undefined,
      evidence: "native-trace",
    });
    const result = decide({ checks: [[stopped]] });
    assert.equal(result.counts.checks, state === "interrupted" ? 1 : 0);
    assert.equal(result.next, "escalate");
    assert.equal(result.pause.outcome, "not run");
    assert.throws(() => decide({ checks: [[stopped, launch("launch-2", "pending")]] }), /could not start/);
  }
});

test("missing publication can be recovered only from the existing verifier", () => {
  const first = verdict("FAIL");
  const second = verdict("PASS", "head-2", "2");
  const waiting = { ...second, state: "publication-ready", outcome: undefined };
  const result = decide({ checks: [[first], [waiting]], repair }, "head-2");
  assert.equal(result.next, "publish-existing");
  assert.equal(result.verifier, waiting.verifier);
  assert.deepEqual(result.verdicts.map((publication) => publication.outcome), ["FAIL"]);
  assert.deepEqual(result.counts, { launches: 2, checks: 2, repairs: 1 });
  assert.throws(() => decide({ checks: [[first], [{ ...waiting, verifier: first.verifier }]], repair }), /fresh verifier/);
});

const project = {
  project: "https://github.com/example/workflow/issues/30",
  reviewedRevision: "reviewed-head",
};

test("a project repair starts with one allocated repair and its only FAIL pauses delivery", () => {
  const scope = { ...ticket, ...project, kind: "project-repair", findings: ["finding-1", "finding-2"] };
  assert.throws(() => decide({}, "head-2", scope), /allocated repair/);
  const record = { repair, checks: [[verdict("FAIL", "head-2")]] };
  const result = decide(record, "head-2", scope);
  assert.deepEqual(result.counts, { launches: 1, checks: 1, repairs: 1 });
  assert.equal(result.next, "escalate");
  assert.equal(result.pause.outcome, "FAIL");
  assert.throws(() => decide({ ...record, checks: [...record.checks, [verdict("PASS", "head-3", "2")]] }, "head-3", scope), /at most one/);
  assert.throws(() => decide({ ...record, scope }, "head-2", { ...scope, findings: ["finding-2"] }), /original scope/);
});

test("completed review axes are reused and each applicable sibling axis gets its own opportunity", () => {
  const review = { ...ticket, ...project, kind: "review-axis", assignment: project.project };
  const scope = { ...review, axis: "Standards" };
  const reviewed = verdict("reviewed", project.reviewedRevision);
  const record = { scope, checks: [[reviewed]] };
  assert.equal(decide(record, "rebased-head", scope).next, "use-review");
  assert.throws(() => decide({ ...record, checks: [[reviewed], [reviewed]] }, project.reviewedRevision, scope), /at most one/);
  assert.throws(() => decide(record, project.reviewedRevision, { ...review, axis: "Tests" }), /original scope/);
  assert.equal(decide({}, project.reviewedRevision, { ...review, axis: "Tests" }).next, "launch");
});

test("a changed head after PASS requires applicable carried evidence and cannot reopen Verify", () => {
  const first = verdict("PASS");
  const record = { checks: [[first]] };
  const result = decide(record, "rebased-head");
  assert.equal(result.next, "reconcile-passed-revision");
  assert.equal(result.mergeEvidence, undefined);
  const carriedVerdict = { revision: "rebased-head", verdictEvidence: first.evidence, evidence: "coordinator-rebase-evidence" };
  assert.equal(decide({ ...record, carriedVerdict }, "rebased-head").mergeEvidence, carriedVerdict.evidence);
  assert.equal(decide({ ...record, carriedVerdict }, "newer-head").mergeEvidence, undefined);
  assert.throws(() => decide({ ...record, carriedVerdict: { ...carriedVerdict, verdictEvidence: "unrelated-pass" } }, "rebased-head"), /published verdict/);
});

test("recovered publication preserves the pause and the previously delivered escalation", () => {
  const first = verdict("FAIL");
  const second = verdict("PASS", "head-2", "2");
  const interrupted = { ...second, state: "interrupted", outcome: undefined };
  const result = decide({ checks: [[first], [interrupted]], repair }, "head-2");
  const recovered = decide({ checks: [[first], [second]], repair, pause: result.pause, escalationEvidence: "coordinator-receipt" }, "head-2");
  assert.equal(recovered.next, "paused");
  assert.equal(recovered.pause.id, result.pause.id);
  assert.equal(recovered.mergeEvidence, undefined);
  assert.deepEqual(recovered.verdicts.map((publication) => publication.outcome), ["FAIL", "PASS"]);
});

const cli = fileURLToPath(new URL("./verification-limits.mjs", import.meta.url));

function replay(input) {
  return spawnSync(process.execPath, [cli], { input: JSON.stringify(input), encoding: "utf8" });
}

test("the portable decision preserves an escalated pause through handoff and rejects a duplicate", () => {
  const second = { ...verdict("FAIL", "head-2", "2"), owner: "owner-2" };
  const checks = [[verdict("FAIL")], [second]];
  const record = { scope: ticket, checks, repair: { ...repair, owner: "owner-2" } };
  const response = replay({ scope: ticket, revision: "head-2", record });
  assert.equal(response.status, 0, response.stderr);
  const first = JSON.parse(response.stdout);
  assert.equal(first.next, "escalate");
  const checkpoint = JSON.stringify({ ...record, pause: first.pause, escalationEvidence: "coordinator-receipt" });
  for (const [change, revision] of [
    ["new head", "head-3"], ["rebase", "rebased-head"], ["reopen PR", "head-2"],
    ["split ticket", "split-head"], ["change owner", "head-2"], ["compact context", "head-2"],
    ["roll back", "head-1"], ["move from Mac to Cloud", "head-2"],
  ]) {
    const replayed = replay({ scope: ticket, revision, record: JSON.parse(checkpoint) });
    assert.equal(replayed.status, 0, change);
    const observed = JSON.parse(replayed.stdout);
    assert.equal(observed.next, "paused", change);
    assert.equal(observed.pause.id, first.pause.id, change);
    assert.deepEqual(observed.counts, first.counts, change);
    assert.deepEqual(observed.verdicts, first.verdicts, change);
    assert.equal(observed.mergeEvidence, undefined, change);
  }
  const split = { ...ticket, assignment: "https://github.com/example/workflow/issues/42" };
  const wrongScope = replay({ scope: split, revision: "split-head", record });
  assert.equal(wrongScope.status, 1);
  assert.match(wrongScope.stderr, /original scope/);
  const changedCriteria = replay({ scope: { ...ticket, criteria: "later-criteria" }, revision: "head-2", record });
  assert.equal(changedCriteria.status, 1);
  assert.match(changedCriteria.stderr, /original scope/);
  const duplicate = replay({ scope: ticket, revision: "head-3", record: { ...record, checks: [...checks, [verdict("PASS", "head-3", "3")]] } });
  assert.equal(duplicate.status, 1);
  assert.match(duplicate.stderr, /at most two checks/);
  assert.equal(duplicate.stdout, "");
  const sibling = { ...ticket, assignment: "https://github.com/example/workflow/issues/43" };
  assert.equal(decide({}, "sibling-head", sibling).next, "launch");
});

test("a changed head after a failed repair launch requires reconciling repair evidence first", () => {
  const first = verdict("FAIL");
  const missed = launch("launch-2", "never-started", { revision: "head-2", evidence: "native-proof" });
  const record = { checks: [[first], [missed]], repair };
  assert.equal(decide(record, "head-3").next, "finish-repair");
  const updatedRepair = { ...repair, revision: "head-3", evidence: "updated-checks" };
  assert.equal(decide({ ...record, repair: updatedRepair }, "head-3").next, "retry-launch");
});
