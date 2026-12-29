import { existsSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { oid, run } from "./delivery-github.mjs";

export const resource = path => fileURLToPath(new URL(path, import.meta.url));
export const packRoot = resolve(import.meta.dirname, "../../..");

export function projectCommand(command, args, { cwd, environment }) {
  const cloud = environment === "cloud" && command !== process.execPath;
  const invocation = cloud ? [resource("../../repo-checks/scripts/cloud.mjs"), "--", command, ...args] : args;
  return run(cloud ? process.execPath : command, invocation, { cwd, timeout: 900_000 });
}

export function git(cwd, ...args) {
  return run("git", args, { cwd });
}

export function verifyOrigin(cwd, repository) {
  const origin = git(cwd, "config", "--get", "remote.origin.url");
  const slug = origin.match(/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w.-]+\/[\w.-]+)$/)?.[1]
    .replace(/\.git$/, "");
  if (slug?.toLowerCase() !== repository.toLowerCase()) throw new Error("The workspace origin does not match the assigned repository.");
}

function pathProvided(workspace) {
  if (!isAbsolute(workspace ?? "")) throw new Error("Supply an absolute, isolated project workspace.");
  return workspace;
}

function checkout(repository, workspace, branch, revision, fetchRef) {
  pathProvided(workspace);
  if (existsSync(workspace)) throw new Error("Use a new isolated workspace for the requested checkout.");
  git(process.cwd(), "init", workspace);
  git(workspace, "remote", "add", "origin", `https://github.com/${repository}.git`);
  git(workspace, "fetch", "--no-tags", "origin", fetchRef);
  if (git(workspace, "rev-parse", "FETCH_HEAD") !== revision) throw new Error("The remote changed before isolated checkout.");
  git(workspace, "checkout", ...(branch ? ["-b", branch, revision] : ["--detach", revision]));
  if (branch) git(workspace, "config", `branch.${branch}.mmw-base`, fetchRef.split("/").slice(2).join("/"));

  return workspace;
}

export function ownerWorkspace(issue, claim, options) {
  const { environment, branch, base, revision } = claim;
  let cwd = options.workspace ?? (environment === "cloud" ? join(mkdtempSync(join(tmpdir(), "mmw-owner-")), "project") : undefined);
  if (!cwd && environment === "local") {
    const home = options.home ?? packRoot;
    const match = branch.match(new RegExp(`^([a-z]+)/${issue.number}-(.+)$`));
    if (!match) throw new Error("Use the already assigned worktree for this branch.");
    const [, kind, slug] = match;
    const start = run(join(home, "scripts/worktree"), ["start", issue.name, issue.number, kind, slug, "--base", base]);
    cwd = start.match(/^worktree: (.+)$/m)?.[1];
  }
  pathProvided(cwd);
  if (!existsSync(cwd) && environment === "cloud" && !claim.pr) {
    checkout(issue.repository, cwd, branch, revision, `refs/heads/${base}`);
  }
  return checkOwnerWorkspace(issue, claim, { ...options, workspace: cwd });
}

export function checkOwnerWorkspace(issue, claim, options) {
  const cwd = realpathSync(pathProvided(options.workspace ?? process.cwd()));
  verifyOrigin(cwd, issue.repository);
  if (realpathSync(git(cwd, "rev-parse", "--show-toplevel")) !== cwd
      || git(cwd, "branch", "--show-current") !== claim.branch
      || (claim.environment === "local" && git(cwd, "rev-parse", "--git-dir") === git(cwd, "rev-parse", "--git-common-dir"))) {
    throw new Error("Use the assigned isolated writer checkout and branch.");
  }
  const head = git(cwd, "rev-parse", "HEAD");
  if (!oid(head) || !oid(claim.revision)) throw new Error("Cannot confirm the writer revision.");
  run("git", ["merge-base", "--is-ancestor", claim.revision, head], { cwd });
  return cwd;
}

export function independentWorkspace(pr, workspace) {
  const cwd = workspace ?? join(mkdtempSync(join(tmpdir(), "mmw-verifier-")), "project");
  checkout(pr.repository, cwd, undefined, pr.head.sha, `refs/pull/${pr.number}/head`);
  return cwd;
}

function checkFacts(args, context) {
  try { return JSON.parse(projectCommand("./scripts/check", [...args, "--json"], context)); }
  catch (error) {
    if (error.stdout) return JSON.parse(error.stdout);
    throw error;
  }
}

export function verifierChecks(cwd, { base, head, originalRecord }, environment, bundle) {
  const context = { cwd, environment };
  const range = `${base}..${head}`;
  const evidenceArgs = bundle ? ["--evidence", bundle] : originalRecord ? ["--run-record", originalRecord] : ["--export-evidence"];
  const replay = checkFacts(["replay", "--range", range, ...evidenceArgs], context);
  const replayRecord = join(mkdtempSync(join(cwd, ".git", "mmw-replay-")), "record.json");
  writeFileSync(replayRecord, `${JSON.stringify(replay)}\n`, { mode: 0o600 });
  const result = { base, head, replayRecord,
    ...(bundle ? { portableEvidence: bundle } : originalRecord ? { originalRecord } : {}) };
  if (!replay.ok || replay.range?.base !== base || replay.identity?.head !== head || replay.identity.dirty !== false || !replay.evidence) {
    return { ...result, status: "incomplete", reason: replay.events?.find(event => event.type === "ERROR")?.message ?? "Selection replay was not confirmed." };
  }
  const { covered, rerun, gap } = replay.evidence;
  const selectedIds = replay.selection.map(item => item.check.id).sort();
  if (!isDeepStrictEqual([...covered.map(item => item.id), ...rerun].sort(), selectedIds)) {
    return { ...result, status: "incomplete", reason: "Replay evidence did not account for the full selection." };
  }
  const results = covered.map(({ id, record, head, source }) => ({ id, status: "passed", source, record, head }));
  Object.assign(result, { results, coverageChanges: replay.coverage_changes, ...(gap && { gap }) });
  if (!rerun.length) return { ...result, status: "passed" };
  result.gap ??= bundle || originalRecord ? "No applicable evidence covered the remaining selection."
    : "No original check evidence was supplied.";

  const fresh = checkFacts(["--base", base, "--fresh", "--only", rerun.join(",")], context);
  const selection = ({ check, scope, files, tests, timeout_s }) => ({ id: check.id, scope, files, tests, timeout_s });
  const expected = replay.selection.filter(item => rerun.includes(item.check.id)).map(selection);
  const identity = ({ worktree, ...fields }) => fields;
  const stable = fresh.storage?.record && fresh.request?.fresh === true && fresh.base?.commit === base &&
    fresh.identity && fresh.identity_after && isDeepStrictEqual(identity(fresh.identity_after), replay.identity_after) &&
    fresh.identity.head === head && fresh.identity.dirty === false;
  result.freshRecord = fresh.storage?.record;
  if (!stable || !isDeepStrictEqual(fresh.selection?.map(selection), expected) ||
      !isDeepStrictEqual(fresh.results?.map(item => item.id), rerun)) {
    return { ...result, status: "incomplete", reason: "Fresh results did not match the replayed revision and selection." };
  }
  results.push(...fresh.results.map(({ id, status, log, reason }) => ({ id, source: "fresh", status,
    ...(status !== "passed" && { log, reason }) })));
  const status = fresh.ok && fresh.results.every(item => item.status === "passed" && item.reused !== true) ? "passed"
    : fresh.results.some(item => item.status === "failed") ? "failed" : "incomplete";
  return { ...result, status };
}

export function checkedHead(cwd, environment, base, message) {
  const unstaged = git(cwd, "diff", "--name-only");
  const untracked = git(cwd, "ls-files", "--others", "--exclude-standard");
  if (unstaged || untracked) throw new Error("Settle unstaged and untracked changes before submitting. Stage only files for the ticket.");
  if (git(cwd, "diff", "--cached", "--name-only")) {
    if (!message) throw new Error("Give the commit message for the staged change.");
    projectCommand("git", ["commit", "-m", message], { cwd, environment });
  }
  const head = git(cwd, "rev-parse", "HEAD");
  let evidence;
  try {
    evidence = JSON.parse(projectCommand("./scripts/check", ["--json", "--base", `origin/${base}`], { cwd, environment }));
  } catch (error) {
    if (!error.stdout) throw error;
    const receipt = JSON.parse(error.stdout);
    const results = receipt.findings ?? receipt.events ?? [];
    throw new Error(`The repository check did not pass. ${receipt.storage?.record ?? JSON.stringify(results)}`);
  }
  if (!evidence.ok || !evidence.storage?.record || evidence.identity?.head !== head || evidence.identity.dirty
      || git(cwd, "status", "--porcelain")) throw new Error("No passing check record for the clean submitted head.");
  return { head, checkRecord: evidence.storage.record, checks: evidence.results.map(({ id, status }) => ({ id, status })),
    tree: git(cwd, "rev-parse", "HEAD^{tree}") };
}
