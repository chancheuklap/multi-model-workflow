import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, isAbsolute, join, resolve } from "node:path";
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
  let cwd = options.workspace;
  if (!cwd && environment === "cloud" && !options.pickup) cwd = join(mkdtempSync(join(tmpdir(), "mmw-owner-")), "project");
  if (environment === "local" && (!cwd || options.pickup)) {
    const home = options.home ?? packRoot;
    const match = branch.match(new RegExp(`^([a-z]+)/${issue.number}-(.+)$`));
    if (!match) throw new Error("Use the already assigned worktree for this branch.");
    const [, kind, slug] = match;
    const start = run(join(home, "scripts/worktree"), [
      "start", issue.name, issue.number, kind, slug, "--base", base, options.pickup ? "--pickup" : "--fresh",
    ], { timeout: 130_000 });
    const assigned = start.match(/^worktree: (.+)$/m)?.[1];
    if (cwd && realpathSync(cwd) !== realpathSync(pathProvided(assigned))) {
      throw new Error("The requested workspace is not the recorded writer worktree.");
    }
    cwd = assigned;
  }
  pathProvided(cwd);
  if (!existsSync(cwd) && environment === "cloud" && !options.pickup) {
    checkout(issue.repository, cwd, branch, revision, `refs/heads/${base}`);
  }
  const workspace = checkOwnerWorkspace(issue, claim, { ...options, workspace: cwd });
  if (!options.pickup && (git(workspace, "rev-parse", "HEAD") !== revision || git(workspace, "status", "--porcelain"))) {
    throw new Error("The fresh workspace is not clean at the confirmed assignment tip. Reconcile without discarding work.");
  }
  return workspace;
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

const previewSize = 6;

function preview(items = [], field, remainder) {
  return { ...(items.length && { [field]: items.slice(0, previewSize) }),
    ...(items.length > previewSize && { [remainder]: items.length - previewSize }) };
}

function checkPreview(results, field) {
  const ordered = results.length <= previewSize ? results
    : [...results.filter(item => item.status !== "passed"), ...results.filter(item => item.status === "passed")];
  return { [field]: [], ...preview(ordered, field, "moreChecks") };
}

function selectionEvidence(selected, command, executionScope) {
  const scope = selected?.scope.kind;
  return { scope, ...(executionScope && executionScope !== scope && { executionScope }),
    ...preview(selected?.tests, "tests", "moreTests"), command };
}

function runEvidence({ selection = [], results = [], identity }, namedCommands) {
  const selected = new Map(selection.map(item => [item.check.id, item]));
  return results.map(({ id, status, command, attempts, deferred, reused_from }) => {
    const attempt = attempts?.at(-1);
    const origin = reused_from && { source: "reused", record: basename(reused_from.record),
      ...(identity.head !== reused_from.head && { head: reused_from.head }) };
    const executed = reused_from ? reused_from.key?.command : attempt ? command : undefined;
    return { id, status, ...(origin ?? (attempt && { source: "fresh" })),
      ...selectionEvidence(selected.get(id), namedCommands.includes(executed) ? executed : undefined, reused_from?.coverage.kind),
      ...(deferred && { deferred: true }),
      ...(status === "failed" && attempt && {
        ...(Number.isInteger(attempt.exit_code) && { exitCode: attempt.exit_code }),
        ...(attempt.signal && { signal: attempt.signal }), ...(attempt.reason === "timeout" && { timedOut: true }),
      }) };
  });
}

export function verifierChecks(cwd, { base, head, originalRecord, namedCommands = [] }, environment, bundle) {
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
  const selected = new Map(replay.selection.map(item => [item.check.id, item]));
  const commandsByHash = new Map(namedCommands.map(command => [createHash("sha256").update(command).digest("hex"), command]));
  const results = covered.map(({ id, record, head, source, coverage, command_hash }) => ({
    id, status: "passed", source, record, head,
    ...selectionEvidence(selected.get(id), commandsByHash.get(command_hash), coverage.kind),
  }));
  const coverageChanges = replay.coverage_changes?.map(({ tests, ...change }) => ({ ...change, ...preview(tests, "tests", "moreTests") }));
  Object.assign(result, checkPreview(results, "results"), preview(replay.changed_paths, "changedPaths", "moreChangedPaths"),
    preview(coverageChanges, "coverageChanges", "moreCoverageChanges"), gap && { gap });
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
  results.push(...runEvidence(fresh, namedCommands));
  const status = fresh.ok && fresh.results.every(item => item.status === "passed" && item.reused !== true) ? "passed"
    : fresh.results.some(item => item.status === "failed") ? "failed" : "incomplete";
  return { ...result, ...checkPreview(results, "results"), status };
}

export function checkedHead(cwd, environment, base, { message, namedCommands }) {
  const unstaged = git(cwd, "diff", "--name-only");
  const untracked = git(cwd, "ls-files", "--others", "--exclude-standard");
  if (unstaged || untracked) throw new Error("Settle unstaged and untracked changes before submitting. Stage only files for the ticket.");
  if (git(cwd, "diff", "--cached", "--name-only")) {
    if (!message) throw new Error("Give the commit message for the staged change.");
    projectCommand("git", ["commit", "-m", message], { cwd, environment });
  }
  const head = git(cwd, "rev-parse", "HEAD");
  const evidence = checkFacts(["--base", `origin/${base}`], { cwd, environment });
  const receipt = { base: evidence.base?.commit, checkRecord: evidence.storage?.record,
    ...preview(evidence.changed_paths, "changedPaths", "moreChangedPaths"), ...checkPreview(runEvidence(evidence, namedCommands), "checks") };
  if (!evidence.ok) {
    const checked = evidence.identity?.head === head && evidence.identity.dirty === false ? { head, ...receipt } : receipt;
    if (!receipt.checkRecord) checked.reason = "The check engine did not save a run record.";
    throw new Error(`The repository check did not pass. ${JSON.stringify(checked)}`);
  }
  if (!evidence.storage?.record || evidence.identity?.head !== head || evidence.identity.dirty
      || git(cwd, "status", "--porcelain")) throw new Error("No passing check record for the clean submitted head.");
  return { head, ...receipt, tree: git(cwd, "rev-parse", "HEAD^{tree}") };
}
