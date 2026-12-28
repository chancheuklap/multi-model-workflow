import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const command = fileURLToPath(new URL("../../skills/mmw-mode/scripts/autopilot.mjs", import.meta.url));

test("the command documents the role operations without requesting a state document", () => {
  const result = spawnSync(process.execPath, [command, "--help"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  for (const operation of ["next", "start", "submit", "receive", "inspect", "verdict", "land"]) {
    assert.match(result.stdout, new RegExp(`^  ${operation} `, "m"));
  }
  assert.doesNotMatch(result.stdout, /observations.json/);
});


const pack = fileURLToPath(new URL("../../", import.meta.url));
const ghFixture = fileURLToPath(new URL("./fixtures/gh", import.meta.url));

function fixture(t, { initialChecks, loseMergeResponse, interruptResult, delayWatch } = {}) {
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
    MMW_REPO_CHECKS_ENGINE: join(pack, "skills/repo-checks/scripts/check.mjs"),
    GIT_CONFIG_COUNT: String(Object.keys(config).length),
  };
  Object.entries(config).forEach(([key, value], index) => {
    env[`GIT_CONFIG_KEY_${index}`] = key;
    env[`GIT_CONFIG_VALUE_${index}`] = value;
  });
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git(path, "init", "--bare", remote);
  const seed = join(path, "seed");
  git(path, "init", "-b", "project/delivery", seed);
  for (const name of ["check", "pre-commit", "pre-push"]) {
    const target = join(seed, name === "check" ? "scripts/check" : `.githooks/${name}`);
    mkdirSync(dirname(target), { recursive: true });
    cpSync(join(pack, "skills/repo-checks/templates", name), target);
  }
  mkdirSync(join(seed, ".agents"));
  writeFileSync(join(seed, ".agents/checks.json"), JSON.stringify({
    integration: "project/delivery", ci_workflow: null, test_files: ["**/*.test.mjs"], affects_all: [], lanes: [], excluded: [], inert: [".agents/checks.json", "scripts/check", ".githooks/**"],
    checks: [{ id: "business", run: `node -e 'require("fs").appendFileSync(process.env.MMW_TEST_CHECKS,"checked\\n")'`,
      inputs: ["answer.txt"], tests: [], ci: false, ci_reason: "Isolated fixture." }],
  }));
  writeFileSync(join(seed, "answer.txt"), "before\n");
  git(seed, "add", ".");
  git(seed, "commit", "-m", "Initial checkout");
  git(seed, "remote", "add", "origin", `${origin}.git`);
  git(seed, "push", "-u", "origin", "project/delivery");
  env.MMW_TEST_CHECKS = join(path, "checks");
  const state = () => JSON.parse(readFileSync(file, "utf8"));
  const save = value => writeFileSync(file, JSON.stringify(value));
  const readyLabels = [{ name: "mmw:ticket" }, { name: "ready-for-agent" }];
  const issue = (number, body, blockers = []) => ({ html_url: ticket(number), state: "open", body, labels: readyLabels, blockers });
  save({ remote, repository, initialChecks, loseMergeResponse, interruptResult, delayWatch, commentId: 0, events: [], pulls: {}, issues: {
    1: issue(1, "## Agreed work\nDeliver the selected change.\n\n## Parent\n[Original](https://github.com/example/delivery/issues/8)"),
    2: { ...issue(2, "## Agreed work\nAdvance after the first delivery.", [1]), parent: 8 },
    3: issue(3, "## Agreed work\nIndependent work."),
    8: issue(8, "## Implementation decisions\nDo not edit unrelated work."),
  } });
  const call = (args, error, binding = command) => {
    const result = spawnSync(process.execPath, [binding, ...args], { cwd: seed, env, encoding: "utf8", timeout: 120_000 });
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
  return { call, env, git, input, origin, path, remote, save, seed, state, ticket, base: "project/delivery" };
}

test("known ticket delivers through a local worktree, original independent evidence, and a recovered merge", { timeout: 100_000 }, t => {
  const f = fixture(t, { loseMergeResponse: true, interruptResult: true, delayWatch: true });
  const [ticket, other, dependent] = [1, 3, 2].map(f.ticket);
  const queued = f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2"]);
  const [{ task: owner }] = queued.launches;
  assert.match(owner, /^pr_owner_1_[a-f0-9]{8}$/);
  assert.deepEqual(f.state().events.filter(x => x.action === "read-issue").map(x => x.issue), ["1"]);
  assert.equal(f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2"]).launches.length, 0);
  f.call(["next", ticket, "--base", f.base, "--authorize", "--slots", "2", "--never-started", owner, "--environment", "cloud"],
    /different scope/);
  assert.equal(f.call(["next", other, dependent, "--base", f.base, "--authorize", "--slots", "0"]).action, "capacity");
  const workspace = join(f.path, "owner");
  f.git(f.seed, "worktree", "add", "-b", "feat/1-delivery", workspace, f.base);
  const started = f.call(["start", ticket, "--assignment", owner, "--workspace", workspace]);
  assert.match(started.requirements, /Do not edit unrelated work/);
  f.input("owner/answer.txt", "after\n");
  f.git(workspace, "add", "answer.txt");
  const submit = f.call(["submit", ticket, "--assignment", owner, "--workspace", workspace, "--message", "Deliver",
    "--title", "Fixture delivery", "--body-file", f.input("pr.md", "Deliver the agreed result.")]);
  assert.equal(submit.status, "ready");
  assert.equal(f.git(workspace, "rev-parse", "HEAD"), submit.head);
  assert.equal(f.git(workspace, "status", "--porcelain"), "");
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), "checked\n");
  const event = ["receive", submit.pr, "--ticket", ticket, "--owner", owner, "--authorize"];
  const verify = f.call(event);
  assert.match(verify.task, /^pr_verifier_1_[a-f0-9]{8}$/);
  assert.notEqual(verify.task, owner);
  assert.doesNotMatch(verify.brief, /Do not edit unrelated work|match the current acceptance criteria/i);
  assert.equal(f.call(event).status, "reconcile-launch");
  const view = f.call(["inspect", submit.pr, "--assignment", verify.task, "--ticket", ticket, "--check-record", submit.checkRecord]);
  assert.equal(f.git(view.workspace, "rev-parse", "HEAD"), submit.head);
  assert.notEqual(view.workspace, workspace);
  assert.match(view.requirements, /Do not edit unrelated work/);
  assert.equal(view.checkEvidence, submit.checkRecord);
  assert.throws(() => f.git(view.workspace, "symbolic-ref", "HEAD"));
  t.after(() => rmSync(dirname(view.workspace), { force: true, recursive: true }));
  const evidence = f.input("proof.md", "Observed the settled file in the isolated checkout.");
  const verdict = f.call(["verdict", submit.pr, "--assignment", verify.task, "--head", submit.head, "--workspace", view.workspace,
    "--outcome", "PASS", "--body-file", evidence]);
  const land = ["land", submit.pr, "--ticket", ticket, "--verifier", verify.task, "--publication", verdict.publication];
  f.call(land, /requires the coordinator/);
  f.call([...land, "--authorize", "--reserved"], /requires the coordinator/);
  f.call([...land.slice(0, -1), submit.readiness, "--authorize"], /native sibling/);
  f.call([...land, "--authorize", "--require-watch"], /Fixture interruption before the issue update/);
  assert.equal(f.state().pulls[1].merged, true);
  assert.equal(f.state().issues[1].state, "open");
  const recovery = [...land, "--authorize", "--queue", f.ticket(8), "--slots", "2"];
  const monitoring = f.call(recovery);
  assert.equal(f.state().issues[1].state, "closed");
  assert.equal(monitoring.watch, "pending");
  assert.equal(monitoring.advanced.launches.length, 0);
  const watched = f.state();
  watched.pulls[1].merged_at = new Date(Date.now() - 30_000).toISOString();
  f.save(watched);
  const settled = f.call(recovery);
  const after = f.state();
  assert.equal(after.issues[1].state, "closed");
  assert.match(after.issues[1].body, /## Handoff[\s\S]*https:\/\/github.com\/example\/delivery\/pull\/1/);
  assert.match(after.issues[1].body, /## Result/);
  assert.equal(settled.watch, "PASS");
  assert.match(settled.advanced.launches[0].task, /^pr_owner_2_/);
  assert.equal(after.events.filter(x => x.action === "merge").length, 1);
  assert.equal(f.git(f.seed, "--git-dir", f.remote, "show", "-s", "--format=%P", settled.mergeCommit).split(" ")[1], submit.head);
  const count = after.events.filter(x => x.action === "watch").length;
  assert.equal(f.call([...land, "--authorize"]).status, "idle");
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
  const f = fixture(t, { initialChecks: "PENDING" });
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
  const workspace = join(f.path, "owner");
  assert.match(call(["start", ticket, "--assignment", owner, "--workspace", workspace]).requirements, /Do not edit unrelated work/);
  f.input("owner/answer.txt", "failure fixture\n");
  f.git(workspace, "add", "answer.txt");
  const submit = ["submit", ticket, "--assignment", owner, "--workspace", workspace];
  const opened = call([...submit, "--message", "First result", "--title", "Delayed PR", "--body-file", f.input("pr.md", "Evidence follows.")]);
  assert.equal(opened.status, "opened");
  assert.equal(opened.pending, "checks-pending");
  const receive = ["receive", opened.pr, "--ticket", ticket, "--owner", owner, "--authorize"];
  assert.equal(call(receive).status, "waiting-for-owner-readiness");
  assert.equal(call(receive).status, "waiting-for-owner-readiness");
  assert.equal(f.state().events.filter(x => x.action === "update-issue" && x.issue === "1").length, 2);
  const green = f.state();
  green.pulls[1].checks = "SUCCESS";
  f.save(green);
  const before = readFileSync(f.env.MMW_TEST_CHECKS, "utf8");
  const ready = call(submit);
  assert.equal(ready.head, opened.head);
  assert.equal(ready.status, "ready");
  assert.equal(readFileSync(f.env.MMW_TEST_CHECKS, "utf8"), before);
  assert.equal(call([...receive, "--slots", "0"]).action, "capacity");
  const first = call([...receive, "--slots", "1"]);
  assert.equal(first.spawn.task_name, first.task);
  assert.equal(call(receive).assignment, first.task);
  const retry = call([...receive, "--never-started", first.task]);
  assert.notEqual(retry.task, first.task);
  call(["inspect", opened.pr, "--assignment", first.task], /No current independent assignment/);
  const inspect = (task, name) => call(["inspect", opened.pr, "--assignment", task, "--workspace", join(f.path, name)]);
  const view = inspect(retry.task, "verify-first");
  const publish = (task, view, outcome, error) => call(["verdict", opened.pr, "--assignment", task, "--head", view.head,
    "--workspace", view.workspace, "--outcome", outcome, "--body-file", f.input(`verdict-${outcome}.md`, "Observed delivery behavior.")], error);
  const changed = f.state();
  changed.issues[8].body += "\n\n## Handoff\nPR opened.\n";
  f.save(changed);
  const material = f.state();
  material.issues[8].body = material.issues[8].body.replace("Do not edit unrelated work.", "Retain temporary output.");
  f.save(material);
  publish(retry.task, view, "FAIL", /original requirements changed/);
  f.save(changed);
  const failure = publish(retry.task, view, "FAIL");
  assert.equal(call([...receive, "--verifier", retry.task, "--publication", failure.publication]).verdict, "FAIL");
  assert.equal(call(receive).status, "assess-failure");
  assert.equal(call([...receive, "--repair"]).action, "resume-owner");
  assert.equal(call(receive).status, "finish-repair");
  const failureLanding = ["land", opened.pr, "--ticket", ticket, "--authorize", "--verifier", retry.task, "--publication", failure.publication];
  call(failureLanding, /requires a passing verdict/);
  f.input("owner/answer.txt", "fixed\n");
  f.git(workspace, "add", "answer.txt");
  const repaired = call([...submit, "--message", "Consolidated repair"]);
  assert.notEqual(repaired.head, ready.head);
  const second = call(receive);
  const after = inspect(second.task, "verify-second");
  const terminal = publish(second.task, after, "FAIL");
  call([...receive, "--verifier", second.task, "--publication", terminal.publication]);
  assert.equal(call([...receive, "--repair"]).status, "escalate");
  assert.equal(f.state().events.filter(item => item.action === "merge").length, 0);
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
    "--base", f.base, "--title", "Standalone", "--body", "Standalone delivery"],
  { cwd: workspace, env: f.env, encoding: "utf8" }).trim();
  const verifier = f.call(["receive", url, "--source", f.ticket(8), "--authorize"]);
  const view = f.call(["inspect", url, "--assignment", verifier.task, "--workspace", join(f.path, "reader")]);
  assert.match(view.requirements, /Do not edit unrelated work/);
  const { publication } = f.call(["verdict", url, "--assignment", verifier.task, "--head", view.head,
    "--workspace", view.workspace, "--outcome", "PASS", "--body-file", f.input("verdict.md", "Reviewed the agreed behavior.")]);
  const land = ["land", url, "--verifier", verifier.task, "--publication", publication];
  f.call(land, /requires the coordinator/);
  assert.equal(f.state().events.filter(event => event.action === "merge").length, 0);
  const current = f.git(workspace, "rev-parse", f.base);
  f.git(workspace, "checkout", f.base);
  f.git(workspace, "commit", "--allow-empty", "-m", "Target moved");
  f.git(workspace, "push", "origin", f.base);
  assert.notEqual(f.git(workspace, "rev-parse", f.base), current);
  f.call([...land, "--authorize"], /target changed/);
  assert.equal(f.state().events.filter(event => event.action === "merge").length, 0);
});
