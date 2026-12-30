import assert from "node:assert/strict";
import subprocess from "node:child_process";
import crypto from "node:crypto";
import { syncBuiltinESMExports } from "node:module";
import { basename } from "node:path";
import { promisify } from "node:util";

export const repository = "example/delivery";
export const ticket = `https://github.com/${repository}/issues/1`;
export const pull = `https://github.com/${repository}/pull/9`;
export const target = "project/delivery";
export const branch = "feat/1-delivery";
export const owner = "pr_owner_1_retained";
export const [initialHead, changedHead, targetTip, mergeCommit] = ["a", "b", "c", "d"].map(ch => ch.repeat(40));

const marker = value => `<!-- mmw-delivery ${Buffer.from(JSON.stringify(value)).toString("base64url")} -->`;
export function record(comment) {
  const encoded = comment.body.match(/^<!-- mmw-delivery ([\w-]+) -->$/m)?.[1];
  assert.ok(encoded, "Simulated forge comment must carry a delivery record");
  return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
}

export function seed(projectRepair, beforePR = false, criteria) {
  const claim = { type: "owner", environment: "local", base: target, branch, fresh: true, owner, pr: beforePR ? undefined : pull,
    ...(projectRepair && { repair: { criteria, project: `${ticket}/review`, reviewedRevision: targetTip, findings: ["Blocking project finding"] } }) };
  const state = {
    issueBody: `## Acceptance criteria\nDeliver the agreed change.\n${beforePR ? "" : `\n## Handoff\n\n${pull}\n${marker(claim)}\n`}`,
    beforePR,
    issueState: "open", issueLabels: ["mmw:ticket", "ready-for-agent", "customer-request"],
    head: initialHead, merged: false, serial: 0, comments: [], mergeWrites: 0,
  };
  if (!beforePR) ready(state);
  return state;
}

function comment(state, body) {
  const saved = { body, html_url: `${pull}#issuecomment-${state.comments.length + 1}` };
  state.comments.push(saved);
  return saved.html_url;
}

export function ready(state) {
  comment(state, marker({ type: "ready", tree: state.head, key: state.head, head: state.head, owner, ticket, target, targetTip }));
}

export function resolve(state, source, criteria) {
  const readiness = state.comments.findLast(row => record(row).type === "ready");
  return comment(state, marker({ ...record(readiness), type: "resolution", key: readiness.html_url, source, criteria }));
}

export function publish(state, task, head, outcome, criteria) {
  return comment(state, marker({ type: "verdict", key: task, ticket, head, target, targetTip, outcome, criteria }));
}

const full = nodes => ({ nodes, pageInfo: { hasNextPage: false } });
const root = `repos/${repository}`;

function github(state, [command, route, ...args], fault) {
  const prState = state.merged ? "MERGED" : "OPEN";
  const pr = { url: pull, state: prState, baseRefName: target, headRefOid: state.head,
    headRefName: branch, body: "Refs #1", ...(state.merged && { mergeCommit: { oid: mergeCommit } }) };
  const labels = () => state.issueLabels.map(name => ({ name }));
  const issue = { html_url: ticket, state: state.issueState, body: state.issueBody, labels: labels() };
  if (command === "issue" && route === "view" && args[0] === ticket)
    return { url: ticket, body: state.issueBody, updatedAt: "2026-12-29T00:00:00Z" };

  assert.equal(command, "api");
  if (route === "graphql") {
    const [query] = args.filter(arg => arg.startsWith("query="));
    if (query.includes("issue(number: 1)")) return { data: { i0: { issue: { ...issue, url: ticket,
      state: issue.state.toUpperCase(), stateReason: issue.state === "closed" ? "COMPLETED" : null,
      labels: full(issue.labels.filter(label => fault !== "stale-ready" || label.name !== "execution-paused")),
      blockedBy: full([]), closedByPullRequestsReferences: full(state.beforePR ? [] : [pr]),
    } } } };
    if (query.includes("pullRequest(number: 9)")) return { data: { i0: { pullRequest: {
      ...pr, isDraft: false, reviewDecision: null, mergeable: "MERGEABLE", mergeStateStatus: "CLEAN", baseRef: { target: { oid: targetTip } },
      commits: { nodes: [{ commit: { oid: state.head, statusCheckRollup: { state: "SUCCESS" } } }] },
      reviewThreads: full([]),
    } } } };
    if (query.includes("pullRequests(first:")) return { data: { i0: {
      trunk: { target: { oid: targetTip } }, branch: state.beforePR ? null : { target: { oid: state.head } },
      pullRequests: full(state.beforePR ? [] : [{ ...pr, headRepository: { nameWithOwner: repository } }]),
    } } };
  }
  if (route === "--paginate" && args.join(" ") === `--slurp ${root}/issues/9/comments?per_page=100`) {
    if (fault === "missing-page") return [null];
    if (fault === "missing-reservation") return [state.comments.filter(row => record(row).type !== "verify")];
    return [state.comments];
  }
  if (route === `${root}/issues/1`) {
    if (args.includes("PATCH")) {
      state.issueBody = args.find(arg => arg.startsWith("body=")).slice(5);
      if (args.includes("state=closed")) state.issueState = "closed";
      const labelFields = args.filter(arg => arg.startsWith("labels[]=")).map(arg => arg.slice(9));
      if (labelFields.length || args.includes("labels[]")) state.issueLabels = labelFields;
      if (fault === "lost-write-reply") throw new Error("Forge reply lost after saving issue");
      return { ...issue, body: state.issueBody, state: state.issueState, labels: labels() };
    }
    if (fault === "unverifiable-writer") return { ...issue, body: issue.body.replace(/^<!-- mmw-delivery [\w-]+ -->$/m, "") };
    return issue;
  }
  if (route === `${root}/issues/9/comments` && args.includes("POST")) {
    const body = args.find(arg => arg.startsWith("body=")).slice(5);
    const html_url = comment(state, body);
    if (fault === "lost-write-reply") throw new Error("Forge reply lost after saving comment");
    return { body, html_url };
  }
  if (route === `${root}/pulls/9`) return {
    html_url: pull, state: state.merged ? "closed" : "open", merged: state.merged,
    body: pr.body, base: { ref: target }, head: { sha: state.head, ref: branch, repo: { full_name: repository } },
  };
  if (route === "--method" && args[0] === "GET" && args[1]?.startsWith(`${root}/compare/${mergeCommit}...`))
    return { status: "identical", base_commit: { sha: mergeCommit }, merge_base_commit: { sha: mergeCommit } };
  assert.fail(`Unexpected forge command: ${[command, route, ...args].join(" ")}`);
}

export async function atForge() {
  const original = { execFileSync: subprocess.execFileSync, execFile: subprocess.execFile, randomUUID: crypto.randomUUID };
  let current;
  let fault;
  function execute(command, args) {
    assert.ok(current, "A command escaped the disposable forge scenario");
    if (command === "gh") return JSON.stringify(github(current, args, fault));
    assert.equal(command, process.execPath, `Unexpected external command: ${command}`);
    switch (basename(args[0])) {
      case "land-pr.mjs": {
        assert.deepEqual(args.slice(1, 6), [repository, "9", target, targetTip, current.head]);
        if (fault === "uncertain-merge") throw new Error("Merge receipt unavailable");
        if (!args.includes("--confirm")) {
          current.mergeWrites++;
          current.merged = true;
        }
        assert.equal(current.merged, true);
        return JSON.stringify({ status: "merged", target, base: targetTip, head: current.head, mergeCommit });
      }
      case "watch-merge.mjs":
        assert.deepEqual(args.slice(1, 3), [repository, mergeCommit]);
        return "PASS example/delivery";
      default:
        assert.fail(`Unexpected Node subprocess: ${args[0]}`);
    }
  }
  subprocess.execFileSync = execute;
  subprocess.execFile = Object.assign(function fixtureExecFile() { assert.fail("Unexpected callback API"); }, {
    [promisify.custom]: async (command, args) => ({ stdout: execute(command, args) }),
  });
  crypto.randomUUID = () => `${String(++current.serial).padStart(8, "0")}-0000-4000-8000-000000000000`;
  syncBuiltinESMExports();

  const { commands } = await import("../../../mmwstack/skills/mmw-mode/scripts/autopilot.mjs");
  const { readOriginals } = await import("../../../mmwstack/skills/mmw-mode/scripts/select-spec.mjs");
  return {
    async run(state, operation, input, options, observationFault) {
      assert.equal(current, undefined, "One coordinator operation at a time");
      current = state;
      fault = observationFault;
      try {
        return operation === "criteria" ? readOriginals(ticket).revision : await commands[operation](input, options);
      } finally {
        current = undefined;
        fault = undefined;
      }
    },
    restore() {
      Object.assign(subprocess, { execFileSync: original.execFileSync, execFile: original.execFile });
      crypto.randomUUID = original.randomUUID;
      syncBuiltinESMExports();
    },
  };
}
