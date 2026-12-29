#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const pack = join(root, "mmwstack");
const autopilot = join(pack, "skills/mmw-mode/scripts/autopilot.mjs");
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

function main(action, output) {
  if (action === "--help") {
    console.log("Inside Home worktree scratch: delivery.mjs launch <new-absolute-proof-dir> | doctor | drive");
    return;
  }
  assert(["launch", "doctor", "drive"].includes(action), "See delivery.mjs --help.");
  assert(process.env.MMW_SCRATCH, "Run all steps inside the same Home worktree scratch invocation.");
  const scratch = realpathSync(process.env.MMW_SCRATCH);
  const fixture = join(scratch, "autopilot-delivery");
  const statePath = join(fixture, "forge.json");
  const remote = join(fixture, "remote.git");
  const seed = join(fixture, "seed");
  const writer = join(fixture, "writer");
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
    MMW_REPO_CHECKS_ENGINE: join(pack, "skills/repo-checks/scripts/check.mjs"),
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_ALLOW_PROTOCOL: "file",
    GIT_CONFIG_COUNT: String(Object.keys(config).length),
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
  const follow = (line, args = [], status = 0) => run(seed, "sh", ["-c", `${line} "$@"`, "autopilot-delivery", ...args], status);
  const baseTip = () => git(seed, "ls-remote", "origin", `refs/heads/${target}`).split("\t")[0];

  if (action === "launch") {
    assert(isAbsolute(output ?? ""), "Supply a new absolute proof directory.");
    proof = join(realpathSync(dirname(output)), basename(output));
    assert(proof !== scratch && !proof.startsWith(scratch + sep), "Proof must survive outside scratch.");
    mkdirSync(proof);
    mkdirSync(bin, { recursive: true });
    copyFileSync(join(pack, "tests/autopilot/fixtures/gh"), join(bin, "gh"));
    git(fixture, "init", "--bare", remote);
    git(fixture, "init", "-b", target, seed);
    for (const name of ["check", "pre-commit", "pre-push"]) {
      const destination = join(seed, name === "check" ? "scripts" : ".githooks", name);
      mkdirSync(dirname(destination), { recursive: true });
      copyFileSync(join(pack, "skills/repo-checks/templates", name), destination);
    }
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
    git(seed, "config", "core.hooksPath", ".githooks");
    const issue = (number, body, blockers = []) => ({
      html_url: ticket(number), body, blockers, state: "open", labels: [{ name: "mmw:ticket" }, { name: "ready-for-agent" }],
      ...(number < 4 && { parent: 8 }),
    });
    write(statePath, {
      repository, remote, pulls: {}, events: [], commentId: 0, interruptResult: true, initialChecks: "SUCCESS",
      issues: {
        1: issue(1, `## Acceptance criteria\n${criteria}\n\n## Parent\n[Original agreement](${parent})`),
        2: issue(2, "## Agreed work\nContinue after the delivery.", [1]),
        3: issue(3, "## Agreed work\nWork independently of the delivery."),
        8: issue(8, `## Applicable requirements\n${parentRule}`),
      },
    });
    const manifest = { proof, scratch, revision: git(root, "rev-parse", "HEAD"),
      dirty: Boolean(git(root, "status", "--porcelain")), node: process.version, target, base: baseTip() };
    write(manifestPath, manifest);
    write(join(proof, "launch.json"), manifest);
    console.log(`Launched disposable Git and forge for ${manifest.revision} at ${fixture}`);
    return;
  }

  const launch = read(manifestPath);
  proof = launch.proof;
  if (action === "doctor") {
    assert.equal(git(root, "rev-parse", "HEAD"), launch.revision, "Checkout revision changed after Launch.");
    assert.equal(baseTip(), launch.base, "The fixture target moved before Drive.");
    assert.equal(api("issues/1").state, "open", "The fixture ticket is not open.");
    run(seed, process.execPath, [autopilot, "--help"]);
    console.log(`Ready: ${launch.revision} on ${launch.node}, fixture target ${target} at ${launch.base}`);
    return;
  }

  const grant = ["--authorize", "--host", "native"];
  const queued = call("next", delivery, dependent, unrelated, delivery, "--base", target, "--slots", "3", ...grant);
  assert.deepEqual(queued.launches.map(item => item.ticket).sort(), [delivery, unrelated]);
  const waiting = queued.blocked.find(item => item.ticket === dependent);
  assert.equal(waiting?.action, "complete-prerequisites");
  assert.ok(waiting.reasons.some(reason => reason.ticket === delivery), "The waiting ticket should name its prerequisite.");
  const owner = queued.launches.find(item => item.ticket === delivery);
  git(seed, "worktree", "add", "-b", owner.branch, writer, launch.base);
  const started = JSON.parse(follow(owner.brief.split("\n")[0], ["--workspace", writer]));
  writeFileSync(join(started.workspace, "settings.json"), expected);
  git(started.workspace, "add", "settings.json");
  const prBody = join(fixture, "pr.md");
  writeFileSync(prBody, "Set the requested delivery notice.\n");
  const ready = JSON.parse(follow(started.submit, [
    "--message", "Set delivery notice", "--title", "Set delivery notice", "--body-file", prBody,
  ]));
  assert.equal(ready.status, "ready");
  assert.deepEqual(ready.checks.map(({ id, status }) => [id, status]), [["notice", "passed"]]);
  copyFileSync(ready.checkRecord, join(proof, "owner-check.json"));

  const verifier = JSON.parse(follow(ready.receive, ["--owner", owner.task, ...grant]));
  assert.notEqual(verifier.task, owner.task);
  const view = JSON.parse(follow(verifier.brief.split("\n")[0], ["--workspace", join(fixture, "verifier")]));
  assert.equal(view.head, ready.head);
  assert.notEqual(view.workspace, started.workspace);
  assert.equal(git(view.workspace, "branch", "--show-current"), "");
  follow(view.diff);
  assert.equal(git(view.workspace, "diff", "--name-only", launch.base, view.head), "settings.json");
  assert.equal(readFileSync(join(view.workspace, "settings.json"), "utf8"), expected);
  const checks = JSON.parse(follow(view.checks));
  assert.equal(checks.head, view.head);
  assert.equal(checks.status, "passed");
  assert.deepEqual(checks.results.map(({ id }) => id), ["notice"]);
  copyFileSync(checks.replayRecord, join(proof, "verifier-check.json"));
  if (checks.freshRecord) copyFileSync(checks.freshRecord, join(proof, "verifier-fresh-check.json"));
  const evidence = join(fixture, "verdict.md");
  writeFileSync(evidence, `The detached checkout at ${view.head} changes only settings.json against ${launch.base}. Its notice reads Delivery complete. The selected notice check passed.\n`);
  const verdict = JSON.parse(follow(view.publish, ["--outcome", "PASS", "--body-file", evidence]));
  const publication = comment(verdict.publication);
  assert.equal(publication.html_url, verdict.publication);
  assert.ok(publication.body.includes(view.head) && publication.body.includes(readFileSync(evidence, "utf8").trim()));

  const prPath = `pulls/${basename(ready.pr)}`;
  const land = ["--verifier", verifier.task, "--queue", parent, "--slots", "2", "--require-watch", ...grant];
  follow(verdict.land, land, 1);
  const interrupted = { pr: api(prPath), issue: api("issues/1") };
  assert.equal(interrupted.pr.merged, true);
  assert.equal(interrupted.issue.state, "open");
  assert.doesNotMatch(interrupted.issue.body, /^## Result$/m);
  assert.equal(baseTip(), interrupted.pr.merge_commit_sha);
  const recovered = JSON.parse(follow(verdict.land, land));

  const landed = api(prPath);
  const saved = api("issues/1");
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
  assert.deepEqual(recovered.advanced?.launches.map(item => item.ticket), [dependent]);
  assert.deepEqual(comment(verdict.publication), publication);

  write(join(proof, "delivery.json"), { build: launch.revision, criteria, parentRule, queued, interrupted, publication,
    acceptedHead: view.head, target, parents, mergedSettings, landed, saved, savedResult, watch, workflow, recovered });
  console.log(`PASS: delivered ${delivery} at ${view.head}, recovered ${recovered.mergeCommit}, and released ${dependent}. Evidence: ${proof}`);
}

try {
  main(process.argv[2], process.argv[3]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
