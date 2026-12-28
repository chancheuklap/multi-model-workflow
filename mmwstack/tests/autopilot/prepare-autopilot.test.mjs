import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const command = fileURLToPath(new URL("../../skills/mmw-mode/scripts/prepare-autopilot.mjs", import.meta.url));
const ticket = "https://github.com/example/project/issues/7";
const pr = "https://github.com/example/project/pull/11";
const sibling = "https://github.com/example/project/issues/8";
const base = "project/release";
const branch = "feat/7-delivery";
const repository = "example/project";
const sha = "a".repeat(40);
const head = "b".repeat(40);

const host = { environment: "local", capacity: { free: 2 }, active: [], records: {} };
const scope = { kind: "verify", repository, assignment: ticket, outcome: "delivery", criteria: ticket };
const work = { [ticket]: { branch, authorization: "Authorized project child" } };
const facts = {
  [ticket]: {
    state: "OPEN", labels: ["mmw:ticket", "ready-for-agent"], blockers: { items: [], complete: true },
    pulls: { items: [], complete: true },
  },
};
const frontier = {
  mode: "known", ticket, facts,
  tickets: {
    [ticket]: { kind: "code", authorized: true, base },
    [sibling]: { kind: "code", authorized: true, base },
  },
};
const records = {
  [ticket]: {
    identity: { status: "clear" },
    trunk: { status: "current", base, sha },
    branch: { status: "absent" },
    workspace: { status: "current", id: "/work/7", environment: "local", repository, base, branch, headSha: sha },
    pulls: { complete: true, items: [] },
  },
};

function prepare(input, args = []) {
  const result = spawnSync(process.execPath, [command, ...args], {
    encoding: "utf8", input: JSON.stringify(input),
  });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("a known ticket prepares one owner assignment from queue and native facts", () => {
  const action = prepare({ frontier, work, host: { ...host, records } });
  assert.equal(action.action, "launch");
  assert.equal(action.id, ticket);
  assert.equal(action.launchKey, ticket);
  assert.equal(action.role, "PR owner");
  assert.match(action.brief, /https:\/\/github.com\/example\/project\/issues\/7/);
  assert.match(action.brief, /Worktree: \/work\/7/);
  assert.match(action.brief, /Base branch: project\/release/);
  assert.doesNotMatch(JSON.stringify(action), /issues\/8/);
});

const ready = {
  status: "ready", ticket, pr, base, branch, head, owner: "native-owner-1",
  checkRecord: "/evidence/check.json", receipts: ["https://github.com/example/project/pull/11/checks"],
};
const verification = { scope, checks: [] };
const delivery = { report: ready, verification, workspace: "/isolated/reader" };

test("the coordinator prepares a fresh verifier directly from the owner's settled handoff", () => {
  const action = prepare({ delivery, host });
  assert.equal(action.action, "launch");
  assert.equal(action.role, "verifier");
  assert.equal(action.reservation.revision, head);
  assert.equal(action.reservation.attempt, 1);
  assert.match(action.brief, new RegExp(head));
  assert.match(action.brief, /\/evidence\/check\.json/);
  assert.match(action.brief, /read-only/);
});

test("a lost launch reply is reconciled without preparing another verifier", () => {
  const checks = [[{ state: "pending", revision: head, id: "verify-launch-1", owner: ready.owner }]];
  const action = prepare({ delivery: { ...delivery, verification: { scope, checks } }, host });
  assert.equal(action.action, "reconcile-launch");
  assert.equal(action.launch, "verify-launch-1");
  assert.equal(action.brief, undefined);
  assert.equal(action.spawn, undefined);
});

test("a directly published exact-head verdict advances delivery without owner activity", () => {
  const evidence = `${pr}#issuecomment-1`;
  const checks = [[{ state: "published", outcome: "PASS", revision: head,
    id: "verify-launch-1", owner: ready.owner, verifier: "native-reader-1", evidence }]];
  const action = prepare({ delivery: { ...delivery, verification: { scope, checks } }, host });
  assert.equal(action.action, "prepare-merge");
  assert.equal(action.verdict, evidence);
  assert.equal(action.head, head);
  assert.equal(action.brief, undefined);
});

test("a duplicate frontier event does not re-prepare a launch", () => {
  const event = { id: "github-event-7", tickets: [ticket] };
  const request = { ...frontier, mode: "event", event, previous: {
    reconciled: true, scope: JSON.stringify([
      [ticket, "code", base, undefined, true, false],
      [sibling, "code", base, undefined, true, false],
    ]), seen: [event.id],
  } };
  assert.deepEqual(prepare({ frontier: request, work, host: { ...host, records } }), { action: "idle" });
});

test("confirmed landing resumes missing Result and closure without another merge or watch", () => {
  const mergeCommit = "c".repeat(40);
  const landing = {
    ticket, pr, target: base, base: sha, head, verdict: `${pr}#issuecomment-1`,
    receipt: { status: "merged", target: base, base: sha, head, mergeCommit },
    watch: "active", result: "missing", issue: "open", release: "pending",
  };
  const action = prepare({ landing });
  assert.equal(action.action, "post-merge");
  assert.deepEqual(action.next, ["record-result"]);
  assert.equal(action.mergeCommit, mergeCommit);
  const completed = prepare({ landing: { ...landing, result: "saved", issue: "closed", watch: "settled", release: "released" } });
  assert.deepEqual(completed, { action: "idle" });
  const lostReply = prepare({ landing: { ...landing, receipt: undefined, pending: true } });
  assert.equal(lostReply.action, "confirm-merge");
  assert.equal(lostReply.args.at(-1), "--confirm");
});
