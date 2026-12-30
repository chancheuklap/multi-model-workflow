import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const localHome = process.env.MMW_DIRECT_HOME;
const command = localHome ? join(localHome, "skills/mmw-mode/scripts/autopilot.mjs")
  : fileURLToPath(new URL("../../skills/mmw-mode/scripts/autopilot.mjs", import.meta.url));
const callerBrief = launch => launch.spawn?.message ?? launch.brief;

test("the command documents the role operations without requesting a state document", () => {
  const result = spawnSync(process.execPath, [command, "--help"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  for (const operation of ["next", "start", "submit", "receive", "inspect", "checks", "verdict", "land", "status"]) {
    assert.match(result.stdout, new RegExp(`^  ${operation} `, "m"));
  }
  for (const flag of ["--never-started", "--confirmed-unmerged", "--released", "--needed"]) {
    assert.ok(result.stdout.includes(flag), flag);
  }
  assert.doesNotMatch(result.stdout, /observations.json/);
});


const pack = fileURLToPath(new URL("../../", import.meta.url));
const ghFixture = fileURLToPath(new URL("./fixtures/gh", import.meta.url));

function fixture(t, { initialChecks, loseMergeResponse, interruptResult, delayWatch,
  run = "node --test {tests}", extraTests = [], checkRunner = true } = {}) {
  const path = mkdtempSync(join(tmpdir(), "mmw-direct-"));
  t.after(() => rmSync(path, { force: true, recursive: true }));
  const repository = "example/delivery";
  const origin = `https://github.com/${repository}`;
  const ticket = number => `${origin}/issues/${number}`;
  const remote = join(path, "remote.git");
  const file = join(path, "forge.json");
  const bin = join(path, "bin");
  mkdirSync(bin);
  cpSync(ghFixture, join(bin, "gh"));
  const config = {
    "user.name": "Delivery Fixture",
    "user.email": "delivery@example.com",
    [`url.file://${remote}.insteadOf`]: `${origin}.git`,
  };
  const env = {
    ...process.env, PATH: `${bin}:${process.env.PATH}`, MMW_TEST_FORGE: file, GIT_CONFIG_GLOBAL: "/dev/null",
    MMW_REPO_CHECKS_ENGINE: join(localHome ?? pack, "skills/repo-checks/scripts/check.mjs"),
    GIT_CONFIG_COUNT: String(Object.keys(config).length),
  };
  delete env.NODE_TEST_CONTEXT;
  Object.entries(config).forEach(([key, value], index) => {
    env[`GIT_CONFIG_KEY_${index}`] = key;
    env[`GIT_CONFIG_VALUE_${index}`] = value;
  });
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git(path, "init", "--bare", remote);
  const seed = join(path, "seed");
  git(path, "init", "-b", "project/delivery", seed);
  for (const name of checkRunner ? ["check", "pre-commit", "pre-push"] : []) {
    const target = join(seed, name === "check" ? "scripts/check" : `.githooks/${name}`);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(join(pack, "skills/repo-checks/templates", name), target);
  }
  mkdirSync(join(seed, ".agents"));
  const tests = ["test/business.test.mjs", ...extraTests];
  writeFileSync(join(seed, ".agents/checks.json"), JSON.stringify({
    integration: "project/delivery", ci_workflow: null, test_files: ["**/*.test.mjs"], affects_all: [], lanes: [], excluded: [], inert: [".agents/checks.json", "scripts/check", ".githooks/**"],
    checks: [{ id: "business", run, run_all: "node --test test/*.test.mjs",
      select: `node -e 'require("fs").appendFileSync(process.env.MMW_TEST_SELECTION,"selected\\n"); console.log(JSON.stringify(${JSON.stringify(tests)}))'`,
      inputs: [], sources: ["answer.txt"], tests, needs: ["env:DELIVERY_TEST_SETTING"], ci: false, ci_reason: "Isolated fixture." }],
  }));
  mkdirSync(join(seed, "test"));
  for (const path of extraTests) writeFileSync(join(seed, path), "");
  writeFileSync(join(seed, "test/business.test.mjs"), `
import { appendFileSync } from "node:fs";
appendFileSync(process.env.MMW_TEST_CHECKS, "checked\\n");
if (process.env.DELIVERY_TEST_SETTING === "fail") process.exit(7);
`);
  writeFileSync(join(seed, "answer.txt"), "before\n");
  git(seed, "add", ".");
  git(seed, "commit", "-m", "Initial checkout");
  git(seed, "remote", "add", "origin", `${origin}.git`);
  git(seed, "push", "-u", "origin", "project/delivery");
  env.MMW_TEST_CHECKS = join(path, "checks");
  env.MMW_TEST_SELECTION = join(path, "selections");
  env.DELIVERY_TEST_SETTING = "original";
  const state = () => JSON.parse(readFileSync(file, "utf8"));
  const save = value => writeFileSync(file, JSON.stringify(value));
  const readyLabels = [{ name: "mmw:ticket" }, { name: "ready-for-agent" }];
  const issue = (number, body, blockers = []) => ({ html_url: ticket(number), state: "open", body, labels: readyLabels, blockers });
  save({ remote, repository, initialChecks, loseMergeResponse, interruptResult, delayWatch, commentId: 0, events: [], pulls: {}, issues: {
    1: issue(1, "## Agreed work\nDeliver the selected change. Run `node --test 'test/business.test.mjs'`.\n\n## Parent\n[Original](https://github.com/example/delivery/issues/8)"),
    2: { ...issue(2, "## Agreed work\nAdvance after the first delivery.", [1]), parent: 8 },
    3: issue(3, "## Agreed work\nIndependent work."),
    8: issue(8, "## Implementation decisions\nDo not edit unrelated work."),
  } });
  const call = (args, error, binding = command) => {
    const home = localHome && binding === command ? ["--home", localHome] : [];
    const result = spawnSync(process.execPath, [binding, ...args, ...home], { cwd: seed, env, encoding: "utf8", timeout: 120_000 });
    if (error) {
      assert.notEqual(result.status, 0, result.stdout);
      assert.match(result.stderr, error);
      return;
    }
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  const input = (name, text) => {
    const file = join(path, name);
    writeFileSync(file, text);
    return file;
  };
  const shell = (line, ...args) => execFileSync("sh", ["-c", `${line} "$@"`, "fixture", ...args], {
    cwd: seed, env, encoding: "utf8", timeout: 120_000,
  });
  return { call, env, git, input, origin, path, remote, save, seed, shell, state, ticket, base: "project/delivery" };
}

test("a project repair requires the entire review binding before reserving its owner", t => {
  const f = fixture(t);
  const ticket = f.ticket(1);
  const command = ["next", ticket, "--base", f.base, "--authorize"];
  const before = f.state().issues[1].body;
  const review = ["--review", f.ticket(8), "--reviewed-revision", f.git(f.seed, "rev-parse", "HEAD")];
  for (const partial of [["--finding", "blocker"], review, [...review, "--finding", " "]]) {
    f.call([...command, ...partial], /--review.*--reviewed-revision.*--finding/);
    assert.equal(f.state().issues[1].body, before);
  }
  const [owner] = f.call([...command, ...review, "--finding", "blocker", "--finding", "second blocker"]).launches;
  assert.equal(owner.role, "PR owner");
  const workspace = join(f.path, "repair-owner");
  f.git(f.seed, "worktree", "add", "-b", "feat/1-delivery", workspace, f.base);
  assert.deepEqual(f.call(["comment-pass", ticket, "--assignment", owner.task, "--workspace", workspace]),
    { status: "already-assigned", ticket, reason: "project-repair" });
  f.input("repair-owner/answer.txt", "fixed project findings\n");
  f.git(workspace, "add", "answer.txt");
  const submit = ["submit", ticket, "--assignment", owner.task, "--workspace", workspace];
  const ready = f.call([...submit, "--message", "Resolve findings", "--title", "Project repair", "--body-file", f.input("pr.md", "Fixed.")]);
  const receive = ["receive", ready.pr, "--ticket", ticket, "--owner", owner.task, "--authorize"];
  assert.equal(f.call(receive).status, "finish-repair");
  const fixed = f.call([...submit, "--resolves", f.ticket(8)]);
  const end = f.call(receive);
  assert.equal(end.resolution, fixed.resolution);
  const result = JSON.parse(f.shell(end.land, "--authorize"));
  assert.equal(result.verdict, "REPAIRED");
  assert.equal(result.originalOutcome, "PROJECT_REVIEW");
});

test("project submission rejects a closing link before commit, push or PR creation", t => {
  const f = fixture(t);
  const ticket = f.ticket(1);
  const workspace = join(f.path, "owner");
  const [owner] = f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2", "--workspace", workspace]).launches;
  const branch = "feat/1-delivery";
  f.git(f.seed, "worktree", "add", "-b", branch, workspace, f.base);
  const before = f.git(workspace, "rev-parse", "HEAD");
  f.input("owner/answer.txt", "after\n");
  f.git(workspace, "add", "answer.txt");
  f.call(["submit", ticket, "--assignment", owner.task, "--workspace", workspace, "--message", "Deliver",
    "--title", "Delivery", "--body-file", f.input("pr.md", "Closes #1")], /Autopilot:/);
  assert.equal(f.git(workspace, "rev-parse", "HEAD"), before);
  assert.equal(f.git(workspace, "ls-remote", "--heads", "origin", branch), "");
  assert.deepEqual(f.state().pulls, {});
});

test("unknown capacity reserves a single trial and waits for native progress", t => {
  const f = fixture(t);
  const result = f.call(["next", f.ticket(1), f.ticket(3), "--base", f.base, "--authorize"]);
  assert.equal(result.launches.length, 1);
  assert.deepEqual([result.launches[0].ticket, ...result.waiting].sort(), [f.ticket(1), f.ticket(3)]);
});

test("a partial batch names the reserved ticket and the work waiting for capacity", t => {
  const f = fixture(t);
  const batch = ["next", f.ticket(1), f.ticket(3), "--base", f.base, "--authorize"];
  const waiting = f.call([...batch, "--slots", "0", "--can-finish", "existing-task"]);
  assert.equal(waiting.action, "wait-for-progress");
  assert.deepEqual(waiting.waiting.sort(), [f.ticket(1), f.ticket(3)]);
  const partial = f.call([...batch, "--slots", "2"]);
  assert.equal(partial.launches.length, 1);
  assert.equal(partial.launches[0].status, "reserved");
  assert.deepEqual([partial.launches[0].ticket, ...partial.waiting].sort(), waiting.waiting);
  const repeated = f.call([...batch, "--slots", "0"]);
  assert.equal(repeated.blocked.find(row => row.ticket === partial.launches[0].ticket).assignment, partial.launches[0].task);
});

test("known ticket delivers through a local worktree, original independent evidence, and a recovered merge", { timeout: 100_000 }, t => {
  const f = fixture(t, { loseMergeResponse: true, interruptResult: true, delayWatch: true });
  const [ticket, other, dependent] = [1, 3, 2].map(f.ticket);
  const workspace = join(f.path, "owner's checkout");
  const queued = f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2", "--workspace", workspace]);
  const [assignment] = queued.launches;
  const owner = assignment.task;
  const brief = callerBrief(assignment);
  assert.match(owner, /^pr_owner_1_[a-f0-9]{8}$/);
  assert.ok(brief.includes(`'node' '${command}' 'start' '${ticket}' '--assignment' '${owner}'`));
  assert.deepEqual(f.state().events.filter(x => x.action === "read-issue").map(x => x.issue), ["1"]);
  assert.equal(f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2"]).launches.length, 0);
  f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2", "--never-started", owner, "--environment", "cloud"],
    /different scope/);
  assert.equal(f.call(["next", other, dependent, "--base", f.base, "--authorize", "--slots", "0"]).action, "capacity");
  f.git(f.seed, "worktree", "add", "-b", "feat/1-delivery", workspace, f.base);
  const started = JSON.parse(f.shell(brief.split("\n")[0]));
  assert.match(started.requirements, /Do not edit unrelated work/);
  assert.equal(started.workspace, workspace);
  assert.equal(started.assignedRevision, f.git(f.seed, "rev-parse", f.base));
  assert.equal(started.origin.ticket, ticket);
  assert.equal(started.origin.parent, f.ticket(8));
  assert.equal(started.origin.selection, "full");
  f.input("owner's checkout/answer.txt", "assigned work in progress\n");
  f.call(["start", ticket, "--assignment", owner, "--workspace", workspace], /fresh workspace is not clean/);
  assert.equal(readFileSync(join(workspace, "answer.txt"), "utf8"), "assigned work in progress\n");
  assert.match(started.submission, /commits staged changes.*checks the clean head.*pushes.*opens or reuses/i);
  f.input("owner's checkout/answer.txt", "after\n");
  f.git(workspace, "add", "answer.txt");
  const submittedBody = "## Why\n\nDeliver the agreed result.\n\n```markdown\n## Verification\n```\n\n"
    + "## Verification\n\n- [Acceptance evidence](https://example.com/proof)\n\n## Impact\n\nRefs #1\nRefs #8";
  const submit = JSON.parse(f.shell(started.submit, "--message", "Deliver", "--title", "Fixture delivery",
    "--body-file", f.input("pr.md", submittedBody)));
  assert.equal(submit.status, "ready");
  assert.match(submit.confirmed, /clean head.*pushed.*linked PR.*readiness/i);
  assert.deepEqual(submit.changedPaths, ["answer.txt"]);
  assert.equal(submit.base, f.git(workspace, "merge-base", f.base, submit.head));
  assert.deepEqual(submit.checks, [{ id: "business", status: "passed", source: "fresh",
    scope: "narrowed", tests: ["test/business.test.mjs"], command: "node --test 'test/business.test.mjs'" }]);
  assert.deepEqual(submit.checkSummary, { selected: 1, passed: 1, failed: 0, skipped: 0, blocked: 0, "internal-error": 0 });
  const body = f.state().pulls[1].body;
  const summary = `- Repository checks for \`${submit.head}\` (base \`${submit.base}\`): `
    + "1 selected, 1 passed, 0 failed, 0 skipped, 0 blocked, 0 internal errors.";
  assert.equal(body, submittedBody.replace("## Verification\n\n- [Acceptance", `## Verification\n\n${summary}\n\n- [Acceptance`));
  assert.doesNotMatch(body, /mmw-run|test\/business\.test\.mjs/);
  assert.equal(f.git(workspace, "rev-parse", "HEAD"), submit.head);
  assert.equal(f.git(workspace, "status", "--porcelain"), "");
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), "checked\n");
  assert.deepEqual(JSON.parse(f.shell(started.commentPass)),
    { status: "already-assigned", ticket, reason: "pr-exists", pr: submit.pr });
  const event = ["receive", submit.pr, "--ticket", ticket, "--owner", owner, "--authorize"];
  f.input("seed/parallel.md", "Unrelated work landed.\n");
  f.git(f.seed, "add", "parallel.md");
  f.git(f.seed, "commit", "-m", "Advance the target independently");
  f.git(f.seed, "push", "origin", f.base);
  const changed = f.call(event);
  assert.equal(changed.status, "target-changed");
  assert.equal(changed.previousTarget, started.assignedRevision);
  assert.equal(submit.checkedTargetTip, started.assignedRevision);
  assert.equal(changed.targetTip, f.git(f.seed, "rev-parse", f.base));
  assert.ok(changed.compare.endsWith(changed.previousTarget + "..." + changed.targetTip));
  assert.match(changed.refresh, /--prepared-target/);
  assert.deepEqual(changed.changedPaths, ["parallel.md"]);
  assert.equal(changed.checkConfigChanged, false);
  assert.equal(changed.task, undefined);
  const refresh = ["submit", ticket, "--assignment", owner, "--workspace", workspace];
  const currentTarget = f.git(f.seed, "rev-parse", f.base);
  const evidenceLink = `${submit.pr}#issuecomment-900`;
  const needsRefresh = f.call(refresh);
  assert.equal(needsRefresh.status, "opened");
  assert.equal(needsRefresh.pending, "target-changed");
  assert.equal(needsRefresh.compare, changed.compare);
  f.call([...refresh, "--prepared-target", submit.head, "--merge-evidence", evidenceLink], /merge-preparation evidence for the current target/);
  const bundle = join(f.path, "portable-checks.json");
  const refreshed = f.call([...refresh, "--prepared-target", currentTarget, "--merge-evidence", evidenceLink,
    "--export-evidence", bundle]);
  assert.equal(refreshed.portableEvidence, bundle);
  assert.equal(statSync(bundle).mode & 0o777, 0o600);
  assert.ok(!JSON.stringify(f.state()).includes(bundle));
  assert.equal(refreshed.head, submit.head);
  assert.notEqual(refreshed.readiness, submit.readiness);
  assert.equal(f.state().pulls[1].body, body);
  assert.equal(refreshed.checks[0].source, "reused");
  assert.match(refreshed.checks[0].record, /^\d+-[a-f0-9-]+\.json$/);
  const readyLabels = f.state().issues[1].labels;
  const blockedByLabel = [
    ["execution-paused", /Issue execution is paused/], ["needs-triage", /reserved for the operator/],
    ["ready-for-human", /reserved for the operator/], ["operator-reserved", /reserved for the operator/],
  ];
  for (const [name, error] of blockedByLabel) {
    const blocked = f.state();
    blocked.issues[1].labels = [...readyLabels, { name }];
    f.save(blocked);
    f.call(event, error);
    assert.deepEqual(f.state().issues[1], blocked.issues[1]);
    assert.deepEqual(f.state().pulls[1].comments, blocked.pulls[1].comments);
  }
  const resumed = f.state();
  resumed.issues[1].labels = readyLabels;
  f.save(resumed);
  const verify = JSON.parse(f.shell(refreshed.receive, "--owner", owner, "--authorize", "--host", "native"));
  const verifyBrief = callerBrief(verify);
  t.diagnostic(`Caller briefs: owner ${Buffer.byteLength(brief)} bytes, verifier ${Buffer.byteLength(verifyBrief)} bytes.`);
  assert.match(verify.task, /^pr_verifier_1_[a-f0-9]{8}$/);
  assert.notEqual(verify.task, owner);
  assert.doesNotMatch(verifyBrief, /Do not edit unrelated work/);
  assert.match(verifyBrief, /Read and follow .*pr-verifier\.md before deciding/);
  assert.ok(verifyBrief.includes(`'${command}' 'inspect' '${submit.pr}' '--assignment' '${verify.task}'`));
  assert.equal(f.call(event).status, "reconcile-launch");
  const status = () => f.call(["status", submit.pr, "--ticket", ticket]);
  const reserved = status();
  assert.equal(reserved.verification.next, "reconcile-launch");
  assert.equal(reserved.verification.assignment, verify.task);
  const heldState = f.state();
  heldState.issues[1].labels.push({ name: "execution-paused" });
  f.save(heldState);
  assert.equal(status().hold, "execution-paused");
  heldState.issues[1].labels.pop();
  f.save(heldState);
  const beforeInspection = readFileSync(f.env.MMW_TEST_CHECKS, "utf8");
  const selections = readFileSync(f.env.MMW_TEST_SELECTION, "utf8");
  const view = JSON.parse(f.shell(verifyBrief.split("\n")[0]));
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), beforeInspection);
  assert.equal(readFileSync(f.env.MMW_TEST_SELECTION, "utf8"), selections);
  assert.equal(f.git(view.workspace, "rev-parse", "HEAD"), submit.head);
  assert.notEqual(view.workspace, workspace);
  assert.equal(f.git(view.workspace, "rev-parse", "--path-format=absolute", "--git-common-dir"),
    f.git(workspace, "rev-parse", "--path-format=absolute", "--git-common-dir"));
  assert.match(view.requirements, /Do not edit unrelated work/);
  assert.equal(view.checkEvidence, refreshed.checkRecord);
  assert.match(f.shell(view.diff), /\+after\n/);
  const checks = JSON.parse(f.shell(view.checks));
  assert.equal(checks.status, "passed");
  assert.equal(checks.base, f.git(workspace, "merge-base", currentTarget, submit.head));
  assert.equal(checks.head, submit.head);
  assert.deepEqual(checks.changedPaths, ["answer.txt"]);
  assert.deepEqual(checks.results.map(({ id, source, head }) => [id, source, head]), [["business", "original", submit.head]]);
  assert.equal(checks.results[0].scope, "narrowed");
  assert.deepEqual(checks.results[0].tests, ["test/business.test.mjs"]);
  assert.equal(checks.results[0].command, "node --test 'test/business.test.mjs'");
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), beforeInspection);
  assert.equal(readFileSync(f.env.MMW_TEST_SELECTION, "utf8"), `${selections}selected\n`);
  const replay = JSON.parse(readFileSync(checks.replayRecord, "utf8"));
  assert.equal(replay.identity.head, submit.head);
  assert.equal(replay.identity.dirty, false);
  assert.equal(replay.selection[0].files[0], "answer.txt");
  assert.deepEqual(replay.selection.map(item => item.check.id), ["business"]);
  renameSync(refreshed.checkRecord, `${refreshed.checkRecord}.offline`);
  try {
    const portable = JSON.parse(f.shell(view.checks, "--evidence", bundle));
    assert.equal(portable.portableEvidence, bundle);
    assert.deepEqual(portable.results, checks.results);
  } finally {
    renameSync(`${refreshed.checkRecord}.offline`, refreshed.checkRecord);
  }
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), beforeInspection);
  assert.throws(() => f.git(view.workspace, "symbolic-ref", "HEAD"));
  t.after(() => rmSync(dirname(view.workspace), { force: true, recursive: true }));
  const evidence = f.input("proof.md", "Observed the settled file in the isolated checkout.");
  const verdict = JSON.parse(f.shell(view.publish, "--outcome", "PASS", "--body-file", evidence));
  assert.ok(verdict.land.includes("'--host' 'native'"));
  const land = ["land", submit.pr, "--ticket", ticket, "--verifier", verify.task, "--publication", verdict.publication];
  f.call(land, /requires the coordinator/);
  f.call([...land, "--authorize", "--environment", "cloud"], /assignment environment/);
  f.call([...land, "--authorize", "--reserved"], /requires the coordinator/);
  f.call([...land.slice(0, -1), submit.readiness, "--authorize"], /native sibling/);
  for (const [name, error] of blockedByLabel) {
    const blocked = f.state();
    blocked.issues[1].labels = [...readyLabels, { name }];
    f.save(blocked);
    f.call([...land, "--authorize"], error);
    assert.deepEqual(f.state().issues[1], blocked.issues[1]);
    assert.deepEqual(f.state().pulls[1], blocked.pulls[1]);
  }
  const landingResumed = f.state();
  landingResumed.issues[1].labels = readyLabels;
  f.save(landingResumed);
  f.input("seed/parallel.md", "Further unrelated work landed.\n");
  f.git(f.seed, "add", "parallel.md");
  f.git(f.seed, "commit", "-m", "Move target after verification");
  f.git(f.seed, "push", "origin", f.base);
  const rebasedTarget = f.git(f.seed, "rev-parse", f.base);
  f.git(workspace, "rebase", f.base);
  const rebasedHead = f.git(workspace, "rev-parse", "HEAD");
  const push = old => f.git(workspace, "push", `--force-with-lease=refs/heads/feat/1-delivery:${old}`, "origin", "feat/1-delivery");
  f.input("owner's checkout/answer.txt", "unverified extra change\n");
  f.git(workspace, "commit", "-am", "Add unverified change");
  push(submit.head);
  const otherHead = f.call(refresh).head;
  const carry = ["--carry-verdict", "--workspace", workspace, "--prepared-target", rebasedTarget, "--merge-evidence", evidenceLink];
  f.call([...land, "--authorize", ...carry], /rebased tree differs/);
  assert.equal(f.state().events.filter(event => event.action === "merge").length, 0);
  f.git(workspace, "reset", "--hard", rebasedHead);
  push(otherHead);
  assert.equal(f.call(refresh).head, rebasedHead);
  f.call([...land, "--authorize"], /different head requires authorized clean-rebase evidence/);
  const queue = f.state();
  queue.issues[1].url = "https://api.github.com/repos/example/delivery/issues/1";
  queue.issues[1].labels.push({ name: "customer-request" });
  queue.issues[3].blockers = [1];
  queue.issues[3].parent = 8;
  f.save(queue);
  const recovery = [...land, "--authorize", ...carry, "--require-deployment", "Required deployment",
    "--queue", f.ticket(8), "--slots", "3", "--host", "native"];
  f.call(recovery, /Fixture interruption before the issue update/);
  assert.equal(f.state().pulls[1].merged, true);
  const outstanding = status();
  assert.equal(outstanding.merge.status, "confirmed");
  assert.equal(outstanding.merge.commit, f.state().pulls[1].merge_commit_sha);
  assert.deepEqual(outstanding.outstanding, ["record-result", "close-issue", "clear-transient-labels", "reconcile-watch", "confirm-deployment", "confirm-release"]);
  assert.equal(f.state().events.filter(event => event.action === "watch").length, 0);
  assert.equal(f.state().issues[1].state, "open");
  assert.deepEqual(f.state().issues[1].labels, queue.issues[1].labels);
  const monitoring = f.call(recovery);
  assert.equal(monitoring.issue.url, f.ticket(1));
  assert.notEqual(monitoring.advanced.action, "reconcile-dependents", monitoring.advanced.reason);
  assert.equal(f.state().issues[1].state, "closed");
  assert.deepEqual(f.state().issues[1].labels.map(label => label.name), ["mmw:ticket", "customer-request"]);
  assert.equal(monitoring.watch, "pending");
  assert.equal(monitoring.advanced.launches.length, 0);
  const watched = f.state();
  watched.pulls[1].merged_at = new Date(Date.now() - 30_000).toISOString();
  watched.workflowRuns = [{ name: "Required deployment", conclusion: "skipped" }, { name: "Optional preview", conclusion: "success" }];
  f.save(watched);
  const skipped = f.call(recovery);
  assert.equal(skipped.watch, "pending");
  assert.equal(skipped.advanced.launches.length, 0);
  const failed = f.state();
  failed.workflowRuns = [{ name: "Required deployment", conclusion: "failure" }, { name: "Optional preview", conclusion: "success" }];
  f.save(failed);
  const rejected = f.call(recovery);
  assert.equal(rejected.watch, "FAIL");
  assert.equal(rejected.advanced.launches.length, 0);
  const failureReceipts = () => f.state().events.filter(event => event.action === "comment" && event.body.startsWith("OBSERVED Required deployment [failure]"));
  assert.equal(failureReceipts().length, 1);
  assert.equal(f.call(recovery).advanced.launches.length, 0);
  assert.equal(failureReceipts().length, 1);
  const unrelated = f.state();
  unrelated.workflowRuns = [{ name: "Optional preview", conclusion: "success" }];
  f.save(unrelated);
  assert.equal(f.call(recovery).advanced.launches.length, 0);
  const deployed = f.state();
  deployed.workflowRuns = [{ name: "Optional preview", conclusion: "failure" }, { name: "Required deployment", conclusion: "success" }];
  f.save(deployed);
  const separate = f.call(recovery);
  assert.equal(separate.watch, "FAIL");
  assert.equal(separate.deploymentSuccess, true);
  assert.match(separate.deploymentEvidence, /#issuecomment-\d+$/);
  const launches = separate.advanced.launches;
  assert.deepEqual(launches.map(({ ticket, branch }) => [ticket, branch]).sort(),
    [[dependent, "feat/2-delivery"], [other, "feat/3-delivery"]]);
  for (const action of launches) {
    assert.equal(action.host, "native");
    assert.equal(action.workspace, undefined);
    assert.ok(callerBrief(action).includes(action.ticket));
    assert.doesNotMatch(callerBrief(action), /--workspace/);
  }
  assert.notEqual(launches[0].task, launches[1].task);
  const repeated = f.call(recovery);
  assert.equal(repeated.deploymentEvidence, separate.deploymentEvidence);
  assert.deepEqual(repeated.advanced.launches, []);
  const finished = f.state();
  finished.workflowRuns[0].conclusion = "skipped";
  f.save(finished);
  const settled = f.call(recovery);
  const after = f.state();
  assert.equal(after.issues[1].state, "closed");
  assert.match(after.issues[1].body, /## Handoff[\s\S]*https:\/\/github.com\/example\/delivery\/pull\/1/);
  assert.match(after.issues[1].body, /## Result/);
  assert.equal(settled.watch, "PASS");
  const snapshot = status();
  assert.equal(snapshot.watch.deploymentEvidence, settled.deploymentEvidence);
  assert.equal(snapshot.watch.deploymentSuccess, true);
  assert.deepEqual(snapshot.outstanding, ["confirm-release"]);
  assert.match(snapshot.watch.deploymentEvidence, /#issuecomment-/);
  const missingProof = f.state();
  missingProof.pulls[1].comments = missingProof.pulls[1].comments.filter(c => c.html_url !== settled.deploymentEvidence);
  f.save(missingProof);
  const missing = status();
  assert.equal(missing.watch.deploymentSuccess, false);
  assert.ok(missing.outstanding.includes("confirm-deployment"));
  f.save(after);
  assert.deepEqual(f.state().pulls, after.pulls);
  assert.deepEqual(f.state().issues, after.issues);
  assert.equal(f.state().events.filter(x => x.action === "watch").length, after.events.filter(x => x.action === "watch").length);
  assert.deepEqual(settled.issue, { url: ticket, state: "closed", result: "recorded" });
  assert.equal(settled.verdict, "PASS");
  assert.equal(settled.verifier, verify.task);
  assert.equal(settled.publication, verdict.publication);
  assert.equal(settled.target, f.base);
  assert.equal(settled.base, rebasedTarget);
  assert.equal(settled.head, rebasedHead);
  assert.equal(settled.verifiedHead, submit.head);
  assert.equal(settled.mergeEvidence, evidenceLink);
  assert.match(settled.confirmed, /merge into target.*first parent/i);
  assert.match(settled.watchEvidence, /#issuecomment-\d+$/);
  assert.equal(failureReceipts().length, 1);
  assert.equal(settled.advanced.launches.length, 0);
  assert.equal(after.events.filter(event => event.action === "comment" && event.body.startsWith("Independent verification reserved")).length, 1);
  assert.equal(after.events.filter(x => x.action === "merge").length, 1);
  assert.deepEqual(f.git(f.seed, "--git-dir", f.remote, "show", "-s", "--format=%P", settled.mergeCommit).split(" "), [rebasedTarget, rebasedHead]);
  const count = after.events.filter(x => x.action === "watch").length;
  assert.equal(JSON.parse(f.shell(verdict.land, "--verifier", verify.task, "--authorize")).status, "idle");
  assert.equal(f.state().events.filter(x => x.action === "watch").length, count);
});

function cloudBinding(f) {
  if (process.env.MMW_DIRECT_BUNDLE) return join(process.env.MMW_DIRECT_BUNDLE, "skills/mmw-mode/scripts/autopilot.mjs");
  const target = join(f.path, "bundle", "skills");
  for (const name of ["mmw-mode", "repo-checks", "host-dispatch"]) cpSync(join(pack, "skills", name), join(target, name), { recursive: true });
  const checks = join(target, "repo-checks");
  const templates = Object.fromEntries(["check", "pre-commit", "pre-push"].map(name =>
    [name, readFileSync(join(checks, "templates", name), "utf8")]));
  writeFileSync(join(checks, "scripts/templates.json"), JSON.stringify(templates));
  writeFileSync(join(target, "host-dispatch/scripts/prepare.mjs"), `
const args = process.argv.slice(2);
const task_name = args[args.indexOf("--task-name") + 1];
if (!/^[a-z][a-z0-9_]*$/.test(task_name)) process.exit(1);
console.log(JSON.stringify({ spawn: { task_name, fork_turns: "none", message: args[args.indexOf("--message") + 1] } }));
`);
  return join(target, "mmw-mode/scripts/autopilot.mjs");
}

test("packaged Cloud operations preserve delayed readiness, original agreement and one repair", { timeout: 100_000 }, t => {
  const marker = "fixture-private-command-value";
  const f = fixture(t, { initialChecks: "PENDING", run: `TEST_TOKEN='${marker}' node --test {tests}` });
  const binding = cloudBinding(f);
  const call = (args, error) => f.call([...args, "--environment", "cloud"], error, binding);
  const ticket = f.ticket(1);
  const authorizations = ["--base", f.base, "--authorize", "--slots", "3"];
  const launched = call(["next", ticket, f.ticket(2), f.ticket(3), ...authorizations]);
  assert.equal(launched.launches.length, 2);
  assert.ok(launched.blocked.some(item => item.ticket === f.ticket(2)));
  const [{ task: owner, spawn }] = launched.launches;
  assert.equal(spawn.task_name, owner);
  assert.equal(spawn.fork_turns, "none");
  assert.ok(spawn.message.includes(`'${binding}' 'start' '${ticket}' '--assignment' '${owner}' '--environment' 'cloud'`));
  const workspace = join(f.path, "owner");
  assert.match(call(["start", ticket, "--assignment", owner, "--workspace", workspace]).requirements, /Do not edit unrelated work/);
  assert.equal(f.git(workspace, "rev-parse", "--path-format=absolute", "--git-common-dir"),
    f.git(f.seed, "rev-parse", "--path-format=absolute", "--git-common-dir"));
  const comment = ["comment-pass", ticket, "--assignment", owner, "--workspace", workspace];
  const commentAction = call(comment);
  assert.equal(commentAction.role, "comment-sicko");
  assert.deepEqual(call(comment), { status: "already-assigned", ticket, reason: "reservation-exists", task: commentAction.task });
  f.input("owner/answer.txt", "failure fixture\n");
  assert.equal(call(["start", ticket, "--assignment", owner, "--workspace", workspace, "--pickup"]).workspace, workspace);
  assert.equal(readFileSync(join(workspace, "answer.txt"), "utf8"), "failure fixture\n");
  f.git(workspace, "add", "answer.txt");
  const submit = ["submit", ticket, "--assignment", owner, "--workspace", workspace];
  const opened = call([...submit, "--message", "First result", "--title", "Delayed PR", "--body-file", f.input("pr.md", "Evidence follows."), "--draft"]);
  assert.equal(opened.status, "opened");
  assert.equal(opened.pending, "draft-gate");
  assert.equal(opened.target, f.base);
  assert.equal(opened.draft, true);
  assert.equal(f.state().pulls[1].draft, true);
  const body = f.state().pulls[1].body;
  assert.match(body, /^Evidence follows\.\n\n## Verification\n\n- Repository checks for `[^`]+` \(base `[^`]+`\): 1 selected, 1 passed/);
  assert.ok(body.endsWith(`\n\nRefs ${ticket}\n`));
  assert.ok(!body.includes(marker));
  const receive = ["receive", opened.pr, "--ticket", ticket, "--owner", owner, "--authorize"];
  const originalHandoff = f.state().issues[1].body;
  f.call(receive, /assignment environment/);
  assert.equal(f.state().issues[1].body, originalHandoff);
  assert.equal(call(receive).status, "waiting-for-owner-readiness");
  assert.equal(call(receive).status, "waiting-for-owner-readiness");
  assert.equal(f.state().events.filter(x => x.action === "update-issue" && x.issue === "1").length, 2);
  assert.equal(call(submit).pending, "draft-or-unconfirmed-PR");
  const prepared = f.state();
  prepared.pulls[1].draft = false;
  f.save(prepared);
  const requestedDraft = call([...submit, "--draft"]);
  assert.equal(requestedDraft.status, "opened");
  assert.equal(requestedDraft.pending, "draft-request-unmet");
  assert.equal(requestedDraft.draft, false);
  assert.equal(requestedDraft.readiness, undefined);
  assert.equal(f.state().pulls[1].draft, false);
  assert.equal(call(submit).pending, "checks-pending");
  const green = f.state();
  green.pulls[1].checks = "SUCCESS";
  f.save(green);
  const before = readFileSync(f.env.MMW_TEST_CHECKS, "utf8");
  const ready = call(submit);
  assert.equal(ready.head, opened.head);
  assert.equal(ready.status, "ready");
  assert.equal(ready.draft, false);
  assert.equal(f.state().pulls[1].body, body);
  assert.equal(ready.checks[0].command, undefined);
  assert.ok(!JSON.stringify(ready).includes(marker));
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), before);
  assert.equal(call([...receive, "--slots", "0"]).action, "capacity");
  const first = call([...receive, "--slots", "1"]);
  assert.equal(first.spawn.task_name, first.task);
  assert.match(first.spawn.message, /Read and follow .*pr-verifier\.md before deciding/);
  assert.equal(call(receive).assignment, first.task);
  const retry = JSON.parse(f.shell(ready.receive, "--owner", owner, "--authorize", "--never-started", first.task));
  assert.notEqual(retry.task, first.task);
  call(["inspect", opened.pr, "--assignment", first.task], /No current independent assignment/);
  const inspect = (launch, name) => {
    const line = callerBrief(launch).split("\n").find(line => line.includes(`'inspect' '${opened.pr}' '--assignment' '${launch.task}'`));
    return JSON.parse(f.shell(line, "--workspace", join(f.path, name)));
  };
  const view = inspect(retry, "verify-first");
  const publish = (task, view, outcome, error) => call(["verdict", opened.pr, "--assignment", task, "--head", view.head,
    "--workspace", view.workspace, "--outcome", outcome, "--body-file", f.input(`verdict-${outcome}.md`, "Observed delivery behavior.")], error);
  publish(retry.task, view, "PASS+NOTES", /Complete independent checks/);
  const raw = readFileSync(ready.checkRecord, "utf8");
  const stale = JSON.parse(raw);
  stale.identity.head = f.git(f.seed, "rev-parse", f.base);
  writeFileSync(ready.checkRecord, JSON.stringify(stale));
  try {
    const wrongHead = JSON.parse(f.shell(view.checks));
    assert.match(wrongHead.gap, /clean head and range/);
    assert.deepEqual(wrongHead.results.map(({ source }) => source), ["fresh"]);
  } finally {
    writeFileSync(ready.checkRecord, raw);
  }
  const incomplete = JSON.parse(f.shell(view.checks, "--evidence", f.input("invalid.json", "{}")));
  assert.equal(incomplete.status, "incomplete");
  publish(retry.task, view, "PASS", /Complete independent checks/);
  f.env.DELIVERY_TEST_SETTING = "fail";
  const failedChecks = JSON.parse(f.shell(view.checks));
  assert.equal(failedChecks.status, "failed");
  assert.deepEqual(failedChecks.results.map(({ id, source, status }) => [id, source, status]), [["business", "fresh", "failed"]]);
  assert.deepEqual(failedChecks.results[0].tests, ["test/business.test.mjs"]);
  assert.equal(failedChecks.results[0].exitCode, 1);
  assert.equal(failedChecks.results[0].log, undefined);
  assert.ok(!JSON.stringify(failedChecks).includes(marker));
  assert.ok(readFileSync(failedChecks.freshRecord, "utf8").includes(marker));
  publish(retry.task, view, "PASS", /Resolve the failed independent checks/);
  const failedRetry = JSON.parse(f.shell(view.checks, "--evidence", f.input("invalid-after-failure.json", "{}")));
  assert.equal(failedRetry.status, "incomplete");
  publish(retry.task, view, "PASS", /Resolve the failed independent checks/);
  f.env.DELIVERY_TEST_SETTING = "verifier";
  const freshChecks = JSON.parse(f.shell(view.checks));
  assert.equal(freshChecks.status, "passed");
  assert.match(freshChecks.gap, /No applicable evidence covered the remaining selection/);
  assert.deepEqual(freshChecks.results.map(({ id, source, status }) => [id, source, status]), [["business", "fresh", "passed"]]);
  assert.ok(retry.spawn.message.includes(`'${binding}' 'inspect' '${opened.pr}' '--assignment' '${retry.task}' '--environment' 'cloud'`));
  const changed = f.state();
  changed.issues[8].body += "\n\n## Handoff\nPR opened.\n";
  f.save(changed);
  const material = f.state();
  material.issues[8].body = material.issues[8].body.replace("Do not edit unrelated work.", "Retain temporary output.");
  f.save(material);
  publish(retry.task, view, "FAIL", /original requirements changed/);
  f.save(changed);
  const failure = publish(retry.task, view, "FAIL");
  assert.equal(failure.land, undefined);
  assert.ok(failure.receive);
  assert.doesNotMatch(failure.receive, /--authorize|--repair|--owner|--verifier/);
  const accepted = JSON.parse(f.shell(failure.receive, "--owner", owner, "--verifier", retry.task, "--authorize"));
  assert.equal(accepted.verdict, "FAIL");
  assert.equal(accepted.publication, failure.publication);
  assert.equal(call(receive).status, "assess-failure");
  assert.equal(call([...receive, "--repair"]).action, "resume-owner");
  assert.equal(call(receive).status, "finish-repair");
  call([...submit, "--resolves", failure.publication], /corrected head/);
  const failureLanding = ["land", opened.pr, "--ticket", ticket, "--authorize", "--verifier", retry.task, "--publication", failure.publication];
  call(failureLanding, /requires a passing verdict/);
  f.input("owner/answer.txt", "fixed\n");
  f.git(workspace, "add", "answer.txt");
  const repaired = call([...submit, "--message", "Consolidated repair"]);
  assert.notEqual(repaired.head, ready.head);
  assert.equal(call(comment).status, "already-assigned");
  assert.equal(call(receive).status, "finish-repair");
  call([...submit, "--resolves", ready.readiness], /repair source/);
  const fixed = call([...submit, "--resolves", failure.publication]);
  const end = call(receive);
  assert.equal(end.status, "repair-ready");
  assert.equal(end.resolution, fixed.resolution);
  assert.equal(call(receive).resolution, end.resolution);
  const land = ["land", opened.pr, "--ticket", ticket, "--authorize", "--owner", owner, "--resolution"];
  call([...land, ready.readiness], /resolution/);
  const delivered = f.state();
  f.save({ ...delivered, issues: material.issues });
  call([...land, end.resolution], /requirements changed/);
  f.save(delivered);
  const result = JSON.parse(f.shell(end.land, "--authorize"));
  assert.equal(result.verdict, "REPAIRED");
  assert.equal(result.publication, failure.publication);
  assert.equal(result.resolution, fixed.resolution);
  assert.equal(f.state().events.filter(item => item.action === "merge").length, 1);
});

test("large selections retain exact evidence behind a bounded receipt", { timeout: 100_000 }, t => {
  const cases = Array.from({ length: 8 }, (_, index) => `test/group-${index}.test.mjs`);
  const changed = ["answer.txt", ...Array.from({ length: 8 }, (_, index) => `extra-${index}.txt`)];
  const f = fixture(t, { extraTests: cases });
  const ticket = f.ticket(1);
  const workspace = join(f.path, "owner");
  const { launches: [{ task: owner }] } = f.call(["next", ticket, "--base", f.base, "--authorize", "--workspace", workspace]);
  f.git(f.seed, "worktree", "add", "-b", "feat/1-delivery", workspace, f.base);
  for (const file of changed) f.input(`owner/${file}`, "changed\n");
  f.git(workspace, "add", ".");
  const ready = f.call(["submit", ticket, "--assignment", owner, "--workspace", workspace,
    "--message", "Deliver many changes", "--title", "Large selection", "--body-file", f.input("pr.md", "Delivery evidence.")]);
  const [check] = ready.checks;
  assert.equal(check.status, "passed");
  assert.ok(ready.changedPaths.length > 0 && ready.changedPaths.length < changed.length);
  assert.equal(ready.changedPaths.length + ready.moreChangedPaths, changed.length);
  assert.ok(check.tests.length > 0 && check.tests.length < cases.length + 1);
  assert.equal(check.tests.length + check.moreTests, cases.length + 1);
  assert.equal(check.command, undefined);
  const original = JSON.parse(readFileSync(ready.checkRecord, "utf8"));
  assert.equal(original.identity.head, ready.head);
  assert.deepEqual(original.changed_paths.toSorted(), changed.toSorted());
  assert.deepEqual(original.selection[0].tests.toSorted(), ["test/business.test.mjs", ...cases].toSorted());
  const reader = JSON.parse(f.shell(ready.receive, "--owner", owner, "--authorize"));
  const view = JSON.parse(f.shell(callerBrief(reader).split("\n")[0], "--workspace", join(f.path, "reader")));
  const verification = JSON.parse(f.shell(view.checks));
  assert.equal(verification.status, "passed");
  assert.deepEqual(verification.changedPaths, ready.changedPaths);
  assert.equal(verification.moreChangedPaths, ready.moreChangedPaths);
  const [covered] = verification.results;
  assert.equal(covered.source, "original");
  assert.deepEqual(covered.tests, check.tests);
  assert.equal(covered.moreTests, check.moreTests);
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), "checked\n");
});

test("owner and verifier report a project script named only in the applicable parent scope", { timeout: 100_000 }, t => {
  const f = fixture(t);
  const script = "./scripts/smoke";
  const background = "./scripts/background";
  chmodSync(f.input("seed/scripts/smoke", "#!/bin/sh\nprintf 'checked\\n' >> \"$MMW_TEST_CHECKS\"\n"), 0o755);
  chmodSync(f.input("seed/scripts/background", "#!/bin/sh\nexit 0\n"), 0o755);
  const config = JSON.parse(readFileSync(join(f.seed, ".agents/checks.json"), "utf8"));
  config.checks = [["smoke", script], ["background", background]].map(([id, run]) =>
    ({ id, run, inputs: ["answer.txt"], tests: [], ci: false, ci_reason: "Isolated fixture." }));
  f.input("seed/.agents/checks.json", JSON.stringify(config));
  f.git(f.seed, "add", ".");
  f.git(f.seed, "commit", "-m", "Configure a project script without test files");
  f.git(f.seed, "push", "origin", f.base);
  const state = f.state();
  const parent = f.ticket(8);
  state.issues[8].body = `## Acceptance\nRun \`${script}\`.\n\n## Unrelated scope\nRun \`${background}\`.\n`;
  const fingerprint = execFileSync(process.execPath, [join(pack, "skills/mmw-mode/scripts/select-spec.mjs"), "--fingerprint"], {
    input: JSON.stringify({ url: parent, updatedAt: "2026-12-28T00:00:00Z", body: state.issues[8].body }), encoding: "utf8",
  }).trim();
  state.issues[1].body = `## Agreed work\nExecute the required project check.\n\n## Parent\n[Acceptance](${parent}#acceptance)\n\nRequirements fingerprint: \`${fingerprint}\`\n`;
  f.save(state);
  const ticket = f.ticket(1);
  const workspace = join(f.path, "owner");
  const { launches: [{ task: owner }] } = f.call(["next", ticket, "--base", f.base, "--authorize", "--workspace", workspace]);
  f.git(f.seed, "worktree", "add", "-b", "feat/1-delivery", workspace, f.base);
  const started = f.call(["start", ticket, "--assignment", owner, "--workspace", workspace]);
  assert.equal(started.origin.selection, "sections");
  assert.ok(started.requirements.includes(script));
  assert.ok(!started.requirements.includes(background));
  f.input("owner/answer.txt", "Delivered\n");
  f.git(workspace, "add", "answer.txt");
  const submit = ["submit", ticket, "--assignment", owner, "--workspace", workspace];
  const ready = f.call([...submit, "--message", "Deliver", "--title", "Smoke check", "--body-file", f.input("pr.md", "Evidence.")]);
  assert.deepEqual(ready.checks, [
    { id: "smoke", status: "passed", source: "fresh", scope: "whole", command: script },
    { id: "background", status: "passed", source: "fresh", scope: "whole" },
  ]);
  const resubmitted = f.call(submit);
  assert.equal(resubmitted.checks[0].source, "reused");
  assert.equal(resubmitted.checks[0].command, script);
  assert.equal(resubmitted.checks[1].command, undefined);
  const reader = JSON.parse(f.shell(ready.receive, "--owner", owner, "--authorize"));
  const view = JSON.parse(f.shell(callerBrief(reader).split("\n")[0], "--workspace", join(f.path, "reader")));
  assert.deepEqual(view.origin, started.origin);
  const verified = JSON.parse(f.shell(view.checks));
  assert.equal(verified.status, "passed");
  assert.equal(verified.results[0].source, "original");
  assert.equal(verified.results[0].command, script);
  assert.equal(verified.results[0].tests, undefined);
  assert.equal(verified.results[1].command, undefined);
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), "checked\n");
});

test("standalone Shipping can prepare and publish independently with the original scope", { timeout: 100_000 }, t => {
  const f = fixture(t);
  const workspace = join(f.path, "seed");
  f.git(workspace, "checkout", "-b", "fix/standalone");
  f.input("seed/answer.txt", "standalone\n");
  f.git(workspace, "add", "answer.txt");
  f.git(workspace, "commit", "-m", "Standalone delivery");
  f.git(workspace, "push", "-u", "origin", "fix/standalone");
  const url = execFileSync("gh", ["pr", "create", "--repo", "example/delivery", "--head", "fix/standalone",
    "--base", f.base, "--title", "Standalone", "--body", "Refs #8"],
  { cwd: workspace, env: f.env, encoding: "utf8" }).trim();
  const independent = ["receive", url, "--source", f.ticket(8), "--authorize"];
  const prior = f.state();
  prior.pulls[1].comments.push({ html_url: `${url}#issuecomment-33`, body: "## Independent verification — PASS\n\nPrior assignment without a direct record" });
  f.save(prior);
  assert.equal(f.call(independent).status, "reconcile-verification-history");
  assert.equal(f.state().pulls[1].comments.length, 1);
  const fresh = f.state();
  fresh.pulls[1].comments = [];
  f.save(fresh);
  const held = args => {
    const before = f.state();
    const blocked = f.state();
    blocked.issues[8].labels = [{ name: "ready-for-agent" }, { name: "execution-paused" }];
    f.save(blocked);
    f.call(args, /Issue execution is paused/);
    assert.deepEqual(f.state().pulls[1].comments, before.pulls[1].comments);
    assert.deepEqual(f.state().events, before.events);
    f.save(before);
  };
  held([...independent, "--confirmed-new"]);
  const verifier = f.call([...independent, "--confirmed-new"]);
  assert.match(callerBrief(verifier), /Read and follow .*pr-verifier\.md before deciding/);
  const view = f.call(["inspect", url, "--assignment", verifier.task, "--workspace", join(f.path, "reader")]);
  assert.match(view.requirements, /Do not edit unrelated work/);
  const checks = JSON.parse(f.shell(view.checks));
  assert.deepEqual(checks.results.map(({ id, source, status }) => [id, source, status]), [["business", "fresh", "passed"]]);
  assert.equal(checks.results[0].command, undefined);
  assert.match(checks.gap, /No original check evidence was supplied/);
  const { publication } = f.call(["verdict", url, "--assignment", verifier.task, "--head", view.head,
    "--workspace", view.workspace, "--outcome", "PASS", "--body-file", f.input("verdict.md", "Reviewed the agreed behavior.")]);
  const land = ["land", url, "--verifier", verifier.task, "--publication", publication];
  const publicationStatus = f.call(["status", url]);
  assert.equal(publicationStatus.verification.publication, publication);
  assert.equal(publicationStatus.verification.next, "confirm-native-sender");
  assert.equal(publicationStatus.source, f.ticket(8));
  held(["receive", url, ...land.slice(2), "--authorize"]);
  held([...land, "--authorize"]);
  f.call(land, /requires the coordinator/);
  assert.equal(f.state().events.filter(event => event.action === "merge").length, 0);
  const current = f.git(workspace, "rev-parse", f.base);
  f.git(workspace, "checkout", f.base);
  f.git(workspace, "commit", "--allow-empty", "-m", "Target moved");
  f.git(workspace, "push", "origin", f.base);
  assert.notEqual(f.git(workspace, "rev-parse", f.base), current);
  f.call([...land, "--authorize"], /target changed/);
  const currentTarget = f.git(workspace, "rev-parse", f.base);
  f.call([...land, "--authorize", "--prepared-target", currentTarget], /requires the coordinator's evidence/);
  assert.equal(f.state().events.filter(event => event.action === "merge").length, 0);
  const landed = f.call([...land, "--authorize", "--prepared-target", currentTarget, "--merge-evidence", `${url}#issuecomment-900`]);
  const parents = f.git(workspace, "--git-dir", f.remote, "show", "-s", "--format=%P", landed.mergeCommit).split(" ");
  assert.deepEqual(parents, [currentTarget, view.head]);
});

test("a repository without scripts/check gets native delivery guidance and no structured publish command", { timeout: 100_000 }, t => {
  const f = fixture(t, { checkRunner: false });
  const ticket = f.ticket(1);
  const workspace = join(f.path, "owner");
  const [{ task: owner }] = f.call(["next", ticket, "--base", f.base, "--authorize", "--workspace", workspace]).launches;
  const branch = "feat/1-delivery";
  f.git(f.seed, "worktree", "add", "-b", branch, workspace, f.base);
  f.input("owner/answer.txt", "Native verification route\n");
  f.git(workspace, "add", "answer.txt");
  const original = f.git(workspace, "rev-parse", "HEAD");
  const submit = f.call(["submit", ticket, "--assignment", owner, "--workspace", workspace,
    "--message", "Native change", "--title", "Native change", "--body-file", f.input("native.md", "Native proof.")]);
  assert.equal(submit.status, "unavailable");
  assert.match(submit.reason, /scripts\/check.*native/i);
  assert.equal(f.git(workspace, "rev-parse", "HEAD"), original);
  assert.deepEqual(f.state().pulls, {});

  f.git(workspace, "commit", "-m", "Native change");
  f.git(workspace, "push", "-u", "origin", branch);
  const url = execFileSync("gh", ["pr", "create", "--repo", "example/delivery", "--head", branch,
    "--base", f.base, "--title", "Native change", "--body", "Refs #1"],
  { cwd: workspace, env: f.env, encoding: "utf8" }).trim();
  const verifier = f.call(["receive", url, "--source", ticket, "--authorize", "--confirmed-new"]);
  const view = f.call(["inspect", url, "--assignment", verifier.task, "--workspace", join(f.path, "reader")]);
  assert.equal(view.status, "unavailable");
  assert.match(view.diff, /git.*diff/);
  assert.match(view.requirements, /Deliver the selected change/);
  assert.match(view.reason, /native checks.*direct publication/i);
  assert.equal(view.publish, undefined);
  const reader = [url, "--assignment", verifier.task, "--workspace", view.workspace];
  assert.equal(f.call(["checks", ...reader]).status, "unavailable");
  f.call(["verdict", ...reader, "--head", view.head, "--outcome", "PASS", "--body-file", f.input("proof.md", "Native findings.")],
    /native checks.*direct publication/i);
});

test("zero selected repository checks report the scope of their evidence", { timeout: 100_000 }, t => {
  const f = fixture(t);
  const ticket = f.ticket(1);
  const workspace = join(f.path, "owner");
  const [{ task: owner }] = f.call(["next", ticket, "--base", f.base, "--authorize", "--workspace", workspace]).launches;
  f.git(f.seed, "worktree", "add", "-b", "feat/1-delivery", workspace, f.base);
  const hook = readFileSync(join(workspace, ".githooks/pre-commit"), "utf8");
  f.input("owner/.githooks/pre-commit", `${hook}\n# Fixture edit to a path outside the check selection.\n`);
  f.git(workspace, "add", ".githooks/pre-commit");
  const ready = f.call(["submit", ticket, "--assignment", owner, "--workspace", workspace,
    "--message", "Inert change", "--title", "Inert change", "--body-file", f.input("pr.md", "Review hook output.")]);
  assert.equal(ready.status, "ready");
  assert.equal(ready.checkSummary.selected, 0);
  assert.match(ready.checkCoverage, /zero.*independent evidence/i);
  const verifier = f.call(["receive", ready.pr, "--owner", owner, "--ticket", ticket, "--authorize"]);
  const view = f.call(["inspect", ready.pr, "--assignment", verifier.task, "--workspace", join(f.path, "reader")]);
  const checks = JSON.parse(f.shell(view.checks));
  assert.equal(checks.status, "passed");
  assert.equal(checks.selected, 0);
  assert.deepEqual(checks.results, []);
  assert.match(checks.checkCoverage, /zero.*independent evidence/i);
});

test("pre-existing delivery evidence binds its actual PR, ticket, head and merge", t => {
  const f = fixture(t);
  const gh = (...args) => execFileSync("gh", args, { cwd: f.seed, env: f.env, encoding: "utf8" }).trim();
  f.git(f.seed, "checkout", "-b", "feat/1-previous");
  f.input("seed/answer.txt", "Established delivery\n");
  f.git(f.seed, "add", "answer.txt");
  f.git(f.seed, "commit", "-m", "Historical delivery");
  const head = f.git(f.seed, "rev-parse", "HEAD");
  f.git(f.seed, "push", "origin", "feat/1-previous");
  const pr = gh("pr", "create", "--repo", "example/delivery", "--head", "feat/1-previous", "--base", f.base,
    "--title", "Historical delivery", "--body", "Refs #1");
  const { sha } = JSON.parse(gh("api", "repos/example/delivery/pulls/1/merge", "--method", "PUT", "-f", `sha=${head}`, "-f", "merge_method=merge"));
  const state = f.state();
  const check = ["status", pr, "--head", head, "--base", f.base, "--prepared-target", f.git(f.seed, "rev-parse", f.base)];
  const candidate = f.call(check);
  assert.equal(candidate.merge.status, "confirmed");
  assert.equal(candidate.merge.commit, sha);
  const mismatch = f.call([...check, "--expected-tree", "f".repeat(40)]);
  assert.equal(mismatch.merge.status, "unconfirmed");
  assert.equal(mismatch.merge.commit, sha);
  assert.ok(mismatch.outstanding.includes("reconcile-actual-merge"));
  const publication = `${pr}#issuecomment-1`;
  state.issues[1].state = "closed";
  state.issues[1].body += `\n\n## Handoff\n[PR #1](${pr}) landed.\n\n## Result\n[PR #1](${pr}) merged into \`${f.base}\` at \`${sha}\`. [Independent verification](${publication}) covers \`${head}\`.`;
  const oldVerdict = ticket => ({
    html_url: publication,
    issue_url: "https://api.github.com/repos/example/delivery/issues/1",
    author_association: "OWNER",
    body: `## Independent verification — PASS\n\nNative assignment \`previous_reader\` for [execution ticket](${ticket}).\n\n- Clean pushed head \`${head}\``,
  });
  state.pulls[1].comments.push(oldVerdict(f.ticket(3)));
  f.save(state);
  const args = ["next", f.ticket(2), "--base", f.base, "--authorize", "--slots", "2"];
  assert.equal(f.call(args).launches.length, 0);
  const historical = f.state();
  historical.pulls[1].comments[0] = oldVerdict(f.ticket(1));
  f.save(historical);
  historical.issues[1].body = historical.issues[1].body.replace(`merged into \`${f.base}\``, "merged into `main`");
  f.save(historical);
  assert.equal(f.call(args).launches.length, 0);
  historical.issues[1].body = historical.issues[1].body.replace("merged into `main`", `merged into \`${f.base}\``);
  f.save(historical);
  assert.match(f.call(args).launches[0].task, /^pr_owner_2_/);
});

test("admission holds a ticket paused after frontier read even with a stale ready label", t => {
  const f = fixture(t);
  const state = f.state();
  state.pauseBeforeRestIssue = "1";
  f.save(state);
  const args = ["next", f.ticket(1), "--base", f.base, "--slots", "2"];
  assert.equal(f.call([...args, "--authorize"]).launches.length, 0);
  const paused = f.state();
  assert.deepEqual(paused.issues[1].labels.map(label => label.name), ["mmw:ticket", "ready-for-agent", "execution-paused"]);
  assert.equal(paused.issues[1].body, state.issues[1].body);
  paused.issues[1].labels = state.issues[1].labels;
  paused.issues[1].blockers = [2];
  paused.issues[2].blockers = [];
  f.save(paused);
  f.call(args, /current authorization/);
  assert.equal(f.call([...args, "--authorize"]).launches.length, 0);
  paused.issues[1].blockers = [];
  f.save(paused);
  assert.equal(f.call([...args, "--authorize"]).launches[0].role, "PR owner");
});

test("admission holds a legacy owner and accepts a human prerequisite only after confirmation", t => {
  const f = fixture(t);
  const state = f.state();
  state.issues[1].body += "\n\n## Handoff\nExisting owner and prior verification await native recovery.";
  state.issues[2].blockers = [3];
  state.issues[3].labels = [{ name: "mmw:ticket" }, { name: "ready-for-human" }];
  f.save(state);
  const admit = ["--base", f.base, "--authorize", "--slots", "1", "--can-finish", "settling_native_sibling"];
  const legacy = f.call(["next", f.ticket(1), ...admit]);
  assert.equal(legacy.launches.length, 0);
  assert.ok(legacy.blocked.some(item => item.reason === "reconcile-assignment-history"));
  const dependent = ["next", f.ticket(2), ...admit, "--host", "agy"];
  const confirm = ["--confirmed-human", f.ticket(3)];
  assert.equal(f.call([...dependent, ...confirm]).launches.length, 0);
  const closed = f.state();
  closed.issues[3].state = "closed";
  closed.issues[3].stateReason = "COMPLETED";
  f.save(closed);
  assert.equal(f.call([...dependent, ...confirm]).launches.length, 0);
  closed.issues[3].body += "\n\n## Result\nThe operator approved the proposed decision.";
  f.save(closed);
  assert.equal(f.call(dependent).launches.length, 0);
  const [action] = f.call([...dependent, ...confirm]).launches;
  assert.equal(action.host, "agy");
  assert.equal(action.spawn, undefined);
  assert.equal(action.ticket, f.ticket(2));
  assert.equal(action.branch, "feat/2-delivery");
  assert.match(action.brief, /autopilot-owner\.md/);
  assert.equal(f.state().issues[1].body, state.issues[1].body);
});

test("the observed free slot can admit a read-only ticket without a delivery branch", t => {
  const f = fixture(t);
  const state = f.state();
  state.issues[3].body += "\n\n**Owner**  \nRead-only verification agent. Return evidence to the coordinator.";
  f.save(state);
  const args = ["next", f.ticket(1), f.ticket(3), "--base", f.base, "--authorize", "--slots", "1"];
  const result = f.call(args);
  assert.equal(result.launches.length, 1);
  assert.equal(result.launches[0].role, "reader");
  assert.match(callerBrief(result.launches[0]), /issues\/3/);
  assert.equal(Object.keys(f.state().pulls).length, 0);
  f.call(["start", f.ticket(3), "--assignment", result.launches[0].task], /no active writer/);
  assert.equal(f.call(args).launches?.length ?? 0, 0);
});

test("accepted read-only completion releases its dependent without an issue write or PR for the reader", t => {
  const f = fixture(t);
  const state = f.state();
  state.issues[3].body += "\n\n**Owner**\nRead-only verification agent. Return proof to the coordinator.";
  state.issues[2].blockers = [3];
  f.save(state);
  const assigned = f.call(["next", f.ticket(3), "--authorize", "--slots", "1"]);
  assert.equal(assigned.launches[0].role, "reader");
  const dependent = ["next", f.ticket(2), "--base", f.base, "--authorize", "--slots", "2"];
  assert.equal(f.call(dependent).launches.length, 0);
  const closed = f.state();
  closed.issues[3].state = "closed";
  closed.issues[3].stateReason = "COMPLETED";
  f.save(closed);
  assert.equal(f.call(dependent).launches.length, 0);
  closed.issues[3].body += "\n\n## Result\nAccepted by the coordinator. The requested read-only outcome was verified.";
  closed.issues[3].stateReason = "NOT_PLANNED";
  f.save(closed);
  assert.equal(f.call(dependent).launches.length, 0);
  closed.issues[3].stateReason = "COMPLETED";
  f.save(closed);
  assert.deepEqual(f.call(["next", f.ticket(3), "--authorize"]).complete, [f.ticket(3)]);
  const delivery = f.call(dependent);
  assert.equal(delivery.launches[0].ticket, f.ticket(2));
  assert.match(delivery.launches[0].task, /^pr_owner_2_/);
  assert.equal(f.state().issues[3].body, closed.issues[3].body);
  assert.equal(Object.keys(f.state().pulls).length, 0);
});
