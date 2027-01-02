#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const pack = join(root, "mmwstack");
const entries = ["check", "pre-commit", "pre-push"];
const repository = "example/delivery";
const target = "project/delivery";
const origin = `https://github.com/${repository}`;
const ticket = number => `${origin}/issues/${number}`;
const [delivery, dependent, unrelated, parent] = [1, 2, 3, 8].map(ticket);
const expected = '{"notice":"Delivery complete"}\n';
const criteria = `Set \`notice\` in \`settings.json\` to \`Delivery complete\`. Run \`node --test test/notice.test.mjs\`.`;
const parentRule = "Keep all unrelated files unchanged. Deliver into project/delivery.";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");

function main(action, output, mode, home) {
  assert(["launch", "doctor", "drive"].includes(action), "See delivery.mjs --help.");
  assert(process.env.MMW_SCRATCH, "Run steps through delivery.mjs run or inside one scratch session.");
  assert(["local", "cloud"].includes(mode), "Choose local or cloud.");
  if (mode === "local") assert(isAbsolute(home ?? ""), "Give the absolute paired Home Repo checkout for local mode.");
  const scratch = realpathSync(process.env.MMW_SCRATCH);
  const fixture = join(scratch, "autopilot-delivery");
  const runtime = mode === "cloud" ? join(fixture, "bundle") : pack;
  const autopilot = join(runtime, "skills/mmw-mode/scripts/autopilot.mjs");
  const host = mode === "cloud" ? ["--environment", "cloud"] : ["--host", "native", "--home", home];
  const statePath = join(fixture, "forge.json");
  const remote = join(fixture, "remote.git");
  const seed = join(fixture, "seed");
  const bin = join(fixture, "bin");
  const manifestPath = join(fixture, "launch.json");
  const config = {
    "user.name": "Delivery fixture",
    "user.email": "fixture@example.invalid",
    [`url.file://${remote}.insteadOf`]: `${origin}.git`,
  };
  const env = {
    PATH: `${bin}:${process.env.PATH}`,
    TMPDIR: scratch,
    MMW_TEST_FORGE: statePath,
    DOCTOR_REGISTRY: join(fixture, "registry.json"),
    MMW_REPO_CHECKS_ENGINE: join(pack, "skills/repo-checks/scripts/check.mjs"),
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_ALLOW_PROTOCOL: "file",
    GIT_CONFIG_COUNT: String(Object.keys(config).length),
    NODE_COMPILE_CACHE: join(scratch, "node-compile-cache"),
  };
  Object.entries(config).forEach(([key, value], index) => {
    env[`GIT_CONFIG_KEY_${index}`] = key;
    env[`GIT_CONFIG_VALUE_${index}`] = value;
  });

  let proof;
  function run(cwd, command, args, status = 0) {
    const result = spawnSync(command, args, { cwd, env, encoding: "utf8", timeout: 120_000 });
    appendFileSync(join(proof, "actions.jsonl"), JSON.stringify({
      cwd, command, args, status: result.status, stdout: result.stdout, stderr: result.stderr, error: result.error?.message,
    }) + "\n");
    assert.equal(result.status, status, result.error?.message || result.stderr || `${command} ${args.join(" ")}`);
    return result.stdout;
  }
  const git = (cwd, ...args) => run(cwd, "git", args).trimEnd();
  const api = path => JSON.parse(run(seed, "gh", ["api", `repos/${repository}/${path}`]));
  const comment = url => api(`issues/comments/${url.split("#issuecomment-").at(-1)}`);
  const call = (...args) => JSON.parse(run(seed, process.execPath, [autopilot, ...args]));
  const brief = assignment => (assignment.brief ?? assignment.spawn.message).split("\n")[0];
  const follow = (line, args = [], status = 0) => run(seed, "sh", ["-c", `${line} "$@"`, "autopilot-delivery", ...args], status);
  const baseTip = () => git(seed, "ls-remote", "origin", `refs/heads/${target}`).split("\t")[0];

  if (action === "launch") {
    assert(isAbsolute(output ?? ""), "Supply a new absolute proof directory.");
    proof = join(realpathSync(dirname(output)), basename(output));
    assert(proof !== scratch && !proof.startsWith(scratch + sep), "Proof must survive outside scratch.");
    mkdirSync(proof);
    mkdirSync(bin, { recursive: true });
    copyFileSync(join(pack, "tests/autopilot/fixtures/gh"), join(bin, "gh"));
    if (mode === "cloud") {
      for (const name of ["mmw-mode", "host-dispatch", "repo-checks"]) {
        cpSync(join(pack, "skills", name), join(runtime, "skills", name), { recursive: true });
      }
      const checks = join(runtime, "skills/repo-checks");
      write(join(checks, "scripts/templates.json"), Object.fromEntries(entries.map(name =>
        [name, readFileSync(join(checks, "templates", name), "utf8")])));
    }
    const entry = { name: "delivery", path: seed, remote: `${origin}.git`, integration: target };
    write(env.DOCTOR_REGISTRY, { home: { ...entry, name: "home", path: home ?? root }, repos: [entry] });
    git(fixture, "init", "--bare", remote);
    git(fixture, "init", "-b", target, seed);
    for (const name of entries) {
      const destination = join(seed, name === "check" ? "scripts" : ".githooks", name);
      mkdirSync(dirname(destination), { recursive: true });
      copyFileSync(join(pack, "skills/repo-checks/templates", name), destination);
    }
    writeFileSync(join(seed, ".gitignore"), "build-output.txt\n");
    mkdirSync(join(seed, ".agents"));
    write(join(seed, ".agents/checks.json"), {
      integration: target, ci_workflow: null, test_files: ["**/*.test.mjs"],
      inert: [".agents/checks.json", ".githooks/**", "scripts/check"], affects_all: [], lanes: [], excluded: [],
      checks: [{ id: "notice", run: "node --test test/notice.test.mjs", inputs: ["settings.json", "test/notice.test.mjs"],
        tests: ["test/notice.test.mjs"], needs: ["cmd:node"], ci: false, ci_reason: "Disposable verification fixture." }],
    });
    mkdirSync(join(seed, "test"));
    writeFileSync(join(seed, "test/notice.test.mjs"), `import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
assert.equal(JSON.parse(readFileSync("settings.json")).notice, "Delivery complete");
`);
    write(join(seed, "settings.json"), { notice: "Delivery pending" });
    git(seed, "add", ".");
    git(seed, "commit", "-m", "Seed delivery fixture");
    git(seed, "remote", "add", "origin", `${origin}.git`);
    git(seed, "push", "-u", "origin", target);
    const prepared = git(seed, "rev-parse", "HEAD");
    const upstream = join(fixture, "upstream");
    git(fixture, "clone", "--no-tags", "--branch", target, `${origin}.git`, upstream);
    writeFileSync(join(upstream, "project-version.txt"), "Current assigned revision\n");
    git(upstream, "add", "project-version.txt");
    git(upstream, "commit", "-m", "Advance remote past prepared checkout");
    git(upstream, "push", "origin", target);
    const issue = (number, body, blockers = []) => ({
      html_url: ticket(number), body, blockers, state: "open", labels: [{ name: "mmw:ticket" }, { name: "ready-for-agent" }],
      ...(number < 4 && { parent: 8 }),
    });
    write(statePath, {
      repository, remote, pulls: {}, events: [], commentId: 0, interruptResult: true, initialChecks: "SUCCESS",
      issues: {
        1: { ...issue(1, `## Acceptance criteria\n${criteria}\n\n## Parent\n[Original agreement](${parent})`),
          labels: ["mmw:ticket", "ready-for-agent", "customer-request"].map(name => ({ name })) },
        2: issue(2, "## Agreed work\nContinue after the delivery.", [1]),
        3: issue(3, "## Agreed work\nWork independently of the delivery."),
        8: issue(8, `## Applicable requirements\n${parentRule}`),
      },
    });
    const manifest = { proof, scratch, mode, platform: process.platform, prepared, revision: git(root, "rev-parse", "HEAD"),
      dirty: Boolean(git(root, "status", "--porcelain")), node: process.version, target, base: baseTip() };
    write(manifestPath, manifest);
    write(join(proof, "launch.json"), manifest);
    console.log(`Launched disposable Git and forge for ${manifest.revision} at ${fixture}`);
    return;
  }

  const launch = read(manifestPath);
  assert.equal(launch.mode, mode);
  proof = launch.proof;
  if (action === "doctor") {
    assert.equal(git(root, "rev-parse", "HEAD"), launch.revision, "Checkout revision changed after Launch.");
    assert.equal(baseTip(), launch.base, "The fixture target moved before Drive.");
    assert.equal(api("issues/1").state, "open", "The fixture ticket is not open.");
    run(seed, process.execPath, [autopilot, "--help"]);
    console.log(`Ready: ${launch.revision} on ${launch.node}, fixture target ${target} at ${launch.base}`);
    return;
  }

  const grant = ["--authorize", ...host];
  const issuePath = "issues/1";
  const setPause = paused => {
    const state = read(statePath);
    const { labels } = state.issues[1];
    state.issues[1].labels = paused ? [...labels, { name: "execution-paused" }]
      : labels.filter(label => label.name !== "execution-paused");
    write(statePath, state);
    return api(issuePath);
  };
  const pausedTicket = setPause(true);
  const pausedAdmission = call("next", delivery, "--base", target, "--slots", "3", ...grant);
  assert.equal(pausedAdmission.launches.length, 0);
  assert.deepEqual(api(issuePath), pausedTicket);
  setPause(false);
  const queued = call("next", delivery, dependent, unrelated, delivery, "--base", target, "--slots", "3", ...grant);
  assert.deepEqual(queued.launches.map(item => [delivery, unrelated].find(url => brief(item).includes(url))).sort(), [delivery, unrelated]);
  const waiting = queued.blocked.find(item => item.ticket === dependent);
  assert.equal(waiting?.action, "complete-prerequisites");
  assert.ok(waiting.reasons.some(reason => reason.ticket === delivery), "The waiting ticket should name its prerequisite.");
  const owner = queued.launches.find(item => brief(item).includes(delivery));
  const other = queued.launches.find(item => brief(item).includes(unrelated));
  const started = JSON.parse(follow(brief(owner)));
  const otherWorkspace = JSON.parse(follow(brief(other))).workspace;
  const common = workspace => git(workspace, "rev-parse", "--path-format=absolute", "--git-common-dir");
  const index = workspace => git(workspace, "rev-parse", "--path-format=absolute", "--git-path", "index");
  assert.notEqual(launch.prepared, launch.base);
  assert.equal(git(started.workspace, "rev-parse", "HEAD"), launch.base);
  assert.equal(git(started.workspace, "branch", "--show-current"), started.branch);
  assert.equal(common(started.workspace), common(seed));
  assert.equal(common(otherWorkspace), common(seed));
  assert.notEqual(index(started.workspace), index(otherWorkspace));

  writeFileSync(join(started.workspace, "build-output.txt"), "owner build");
  writeFileSync(join(otherWorkspace, "build-output.txt"), "concurrent build");
  assert.equal(readFileSync(join(started.workspace, "build-output.txt"), "utf8"), "owner build");
  unlinkSync(join(started.workspace, "build-output.txt"));
  git(otherWorkspace, "worktree", "lock", "--reason", "Simulated active work", otherWorkspace);

  writeFileSync(join(started.workspace, "settings.json"), expected);
  const pickup = JSON.parse(follow(brief(owner), ["--pickup"]));
  assert.equal(pickup.workspace, started.workspace);
  assert.equal(pickup.branch, started.branch);
  assert.equal(readFileSync(join(pickup.workspace, "settings.json"), "utf8"), expected);
  git(started.workspace, "add", "settings.json");
  assert.equal(git(otherWorkspace, "diff", "--cached", "--name-only"), "");
  assert.equal(git(seed, "diff", "--cached", "--name-only"), "");
  const prBody = join(fixture, "pr.md");
  writeFileSync(prBody, "Set the requested delivery notice.\n");
  const ready = JSON.parse(follow(started.submit, [
    "--message", "Set delivery notice", "--title", "Set delivery notice", "--body-file", prBody,
  ]));
  assert.equal(ready.status, "ready");
  assert.deepEqual(ready.checks.map(({ id, status }) => [id, status]), [["notice", "passed"]]);
  copyFileSync(ready.checkRecord, join(proof, "owner-check.json"));

  const prPath = `pulls/${basename(ready.pr)}`;
  const pullComments = () => api(`issues/${basename(ready.pr)}/comments?per_page=100`);
  const receive = ["--owner", owner.task, ...grant];
  const beforeReceive = setPause(true);
  const originalComments = pullComments();
  follow(ready.receive, receive, 1);
  assert.deepEqual(api(issuePath), beforeReceive);
  assert.deepEqual(pullComments(), originalComments);
  setPause(false);
  const verifier = JSON.parse(follow(ready.receive, receive));
  assert.notEqual(verifier.task, owner.task);
  const view = JSON.parse(follow(brief(verifier)));
  assert.equal(view.head, ready.head);
  assert.equal(started.assignedRevision, launch.base);
  assert.deepEqual(view.origin, started.origin);
  assert.notEqual(view.workspace, started.workspace);
  assert.equal(common(view.workspace), common(seed));
  assert.notEqual(index(view.workspace), index(started.workspace));
  assert.equal(git(view.workspace, "status", "--porcelain"), "");
  assert.equal(git(view.workspace, "branch", "--show-current"), "");
  follow(view.diff);
  assert.equal(git(view.workspace, "diff", "--name-only", launch.base, view.head), "settings.json");
  assert.equal(readFileSync(join(view.workspace, "settings.json"), "utf8"), expected);
  const checks = JSON.parse(follow(view.checks));
  assert.equal(checks.head, view.head);
  assert.equal(checks.status, "passed");
  assert.deepEqual(checks.results.map(({ id }) => id), ["notice"]);
  assert.equal(read(checks.replayRecord).identity.head, view.head);
  assert.equal(dirname(dirname(checks.replayRecord)), git(view.workspace, "rev-parse", "--absolute-git-dir"));
  copyFileSync(checks.replayRecord, join(proof, "verifier-check.json"));
  if (checks.freshRecord) copyFileSync(checks.freshRecord, join(proof, "verifier-fresh-check.json"));
  const evidence = join(fixture, "verdict.md");
  writeFileSync(evidence, `The detached checkout at ${view.head} changes only settings.json against ${launch.base}. Its notice reads Delivery complete. The selected notice check passed.\n`);
  const verdict = JSON.parse(follow(view.publish, ["--outcome", "PASS", "--body-file", evidence]));
  const publication = comment(verdict.publication);
  assert.equal(publication.html_url, verdict.publication);
  assert.ok(publication.body.includes(view.head) && publication.body.includes(readFileSync(evidence, "utf8").trim()));

  const land = ["--verifier", verifier.task, "--queue", parent, "--slots", "2", "--require-watch", ...grant];
  const beforeLand = setPause(true);
  const originalPR = api(prPath);
  const verdictComments = pullComments();
  follow(verdict.land, land, 1);
  assert.deepEqual(api(issuePath), beforeLand);
  assert.deepEqual(api(prPath), originalPR);
  assert.deepEqual(pullComments(), verdictComments);
  assert.equal(baseTip(), launch.base);
  const resumed = setPause(false);
  follow(verdict.land, land, 1);
  const interrupted = { pr: api(prPath), issue: api(issuePath) };
  assert.equal(interrupted.pr.merged, true);
  assert.deepEqual(interrupted.issue, resumed);
  assert.doesNotMatch(interrupted.issue.body, /^## Result$/m);
  assert.equal(baseTip(), interrupted.pr.merge_commit_sha);
  const beforePickup = pullComments();
  const mergeStatus = call("status", ready.pr, "--ticket", delivery, ...host);
  assert.equal(mergeStatus.merge.status, "confirmed");
  assert.equal(mergeStatus.merge.commit, interrupted.pr.merge_commit_sha);
  assert.ok(mergeStatus.outstanding.includes("record-result"));
  assert.deepEqual(api(issuePath), interrupted.issue);
  assert.deepEqual(pullComments(), beforePickup);
  const recovered = JSON.parse(follow(verdict.land, land));

  const landed = api(prPath);
  const saved = api(issuePath);
  const workflow = JSON.parse(run(seed, "gh", ["run", "list", "--repo", repository, "--commit", recovered.mergeCommit,
    "--json", "status,conclusion,url"]));
  assert.equal(landed.base.ref, target);
  assert.equal(landed.head.sha, view.head);
  assert.equal(landed.merge_commit_sha, interrupted.pr.merge_commit_sha);
  assert.equal(baseTip(), landed.merge_commit_sha);
  assert.equal(recovered.mergeCommit, landed.merge_commit_sha);
  const parents = git(seed, "--git-dir", remote, "show", "-s", "--format=%P", landed.merge_commit_sha).split(" ");
  assert.deepEqual(parents, [launch.base, view.head]);
  assert.equal(git(seed, "--git-dir", remote, "diff", "--name-only", launch.base, landed.merge_commit_sha), "settings.json");
  const mergedSettings = run(seed, "git", ["--git-dir", remote, "show", `${landed.merge_commit_sha}:settings.json`]);
  assert.equal(mergedSettings, expected);
  assert.equal(saved.state, "closed");
  assert.deepEqual(saved.labels.map(label => label.name), ["mmw:ticket", "customer-request"]);
  const result = saved.body.split("\n## Result\n")[1];
  assert.ok(result?.includes(landed.merge_commit_sha) && result.includes(verdict.publication), "Read back the recorded merge and verdict.");
  const encoded = result.match(/^<!-- mmw-delivery ([\w-]+) -->$/m)?.[1];
  assert.ok(encoded, "The closed ticket must retain its landing record.");
  const savedResult = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  assert.deepEqual([savedResult.target, savedResult.head, savedResult.mergeCommit, savedResult.publication, savedResult.watch],
    [target, view.head, landed.merge_commit_sha, verdict.publication, recovered.watch]);
  assert.equal(recovered.watch, "PASS");
  assert.equal(workflow[0]?.conclusion, "success");
  const watch = comment(recovered.watchEvidence);
  assert.ok(watch.body.includes(landed.merge_commit_sha) && watch.body.includes(workflow[0].url));
  assert.deepEqual(recovered.advanced?.launches.map(item => brief(item).includes(dependent)), [true]);
  assert.deepEqual(comment(verdict.publication), publication);
  const events = read(statePath).events;
  assert.equal(events.filter(event => event.action === "merge").length, 1);
  const repeated = JSON.parse(follow(verdict.land, land));
  assert.equal(repeated.mergeCommit, recovered.mergeCommit);
  assert.equal(repeated.advanced?.launches.length ?? 0, 0);
  assert.deepEqual(api(issuePath), saved);
  const writesAndWatch = rows => rows.filter(event => ["merge", "update-issue", "comment", "watch"].includes(event.action));
  assert.deepEqual(writesAndWatch(read(statePath).events), writesAndWatch(events));

  const workspaces = [started.workspace, otherWorkspace, view.workspace];
  const isolation = { sharedObjects: common(seed), workspaces, indexes: workspaces.map(index), prepared: launch.prepared };
  assert.equal(git(seed, "rev-parse", "HEAD"), launch.prepared);
  assert.equal(git(seed, "status", "--porcelain"), "");
  assert.equal(git(view.workspace, "status", "--porcelain", "--ignored"), "");
  git(seed, "worktree", "remove", "--", view.workspace);
  assert.equal(existsSync(view.workspace), false);
  let ownerRelease;
  if (mode === "local") {
    const probe = join(bin, "release-proof");
    writeFileSync(probe, `#!/usr/bin/env node
const [path,branch,head] = process.argv.slice(2);
console.log(JSON.stringify({path,branch,head,released:true,usage:"inactive",pinned:false}));
`, { mode: 0o700 });
    ownerRelease = run(seed, join(home, "scripts/worktree"), ["release", "delivery", started.workspace,
      started.branch, ready.head, "--usage-probe", probe]).trim();
    assert.match(ownerRelease, /^(removed|deferred) worktree /);
  } else {
    assert.equal(git(started.workspace, "status", "--porcelain", "--ignored"), "");
    git(seed, "worktree", "remove", "--", started.workspace);
    ownerRelease = "Removed finished fixture owner after simulated release.";
  }
  assert.equal(existsSync(started.workspace), ownerRelease.startsWith("deferred"));
  assert.equal(readFileSync(join(otherWorkspace, "build-output.txt"), "utf8"), "concurrent build");
  assert.match(git(seed, "worktree", "list", "--porcelain"), /^locked Simulated active work$/m);
  assert.equal(git(seed, "cat-file", "-t", ready.head), "commit");
  env.NODE_DEBUG_NATIVE = "COMPILE_CACHE";
  assert.match(run(seed, process.execPath, [autopilot, "--help"]), /Usage: node autopilot/);
  delete env.NODE_DEBUG_NATIVE;
  const actions = readFileSync(join(proof, "actions.jsonl"), "utf8").trim().split("\n");
  const cacheHit = JSON.parse(actions.at(-1)).stderr.split("\n").find(line => line.includes("autopilot.mjs") && line.includes("cache for") && line.includes("accepted"));
  assert.ok(cacheHit, "Expected the shared Node compile cache to survive worktree cleanup.");

  write(join(proof, "delivery.json"), { build: launch.revision, criteria, parentRule, queued, pausedAdmission, interrupted, mergeStatus, publication,
    acceptedHead: view.head, target, parents, mergedSettings, landed, saved, savedResult, watch, workflow, recovered,
    isolation, cleanup: { ownerRelease, verifierRemoved: true, activeWorktreePreserved: true, cacheHit } });
  console.log(`PASS: delivered ${delivery} at ${view.head}, recovered ${recovered.mergeCommit}, and released ${dependent}. Evidence: ${proof}`);
}

function journey(mode, output, home) {
  if (mode === "local" && !process.env.MMW_SCRATCH) {
    assert(isAbsolute(home ?? ""), "Give the absolute paired Home Repo checkout for local mode.");
    const run = spawnSync(join(home, "scripts/worktree"), ["scratch", process.execPath, import.meta.filename, "run", mode, output, home],
      { stdio: "inherit" });
    if (run.error) throw run.error;
    process.exitCode = run.status ?? 1;
    return;
  }
  const scratch = mode === "cloud" ? mkdtempSync(join(tmpdir(), "mmw-delivery-")) : null;
  if (scratch) process.env.MMW_SCRATCH = scratch;
  try {
    for (const action of ["launch", "doctor", "drive"]) main(action, output, mode, home);
  } finally {
    if (scratch) rmSync(scratch, { force: true, recursive: true });
  }
}

try {
  const [action, ...args] = process.argv.slice(2);
  if (action === "run") journey(...args);
  else if (action === "--help") console.log("delivery.mjs run <local|cloud> <new-absolute-proof-dir> [<paired-home-dir>]");
  else {
    const [mode, output, home] = args;
    main(action, output, mode, home);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
