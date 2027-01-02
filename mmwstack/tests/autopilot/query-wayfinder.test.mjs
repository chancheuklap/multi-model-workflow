import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const command = fileURLToPath(new URL("../../skills/mmw-mode/scripts/query-wayfinder.mjs", import.meta.url));
const repo = "example/repo";
const root = `repos/${repo}/issues`;
const url = number => `https://github.com/${repo}/issues/${number}`;
const issue = (number, title, labels, fields = {}) => ({
  html_url: url(number), title, labels: labels.map(name => ({ name })), body: "",
  state: "open", assignees: [], issue_dependencies_summary: { blocked_by: 0 }, ...fields,
});
const map = issue(10, "Map", ["mmw:map"]);
const mapLink = { url: url(10), title: "Map" };

function github(t, responses) {
  const bin = mkdtempSync(join(tmpdir(), "mmw-wayfinder-"));
  t.after(() => rmSync(bin, { force: true, recursive: true }));
  writeFileSync(join(bin, "gh"), `#!/usr/bin/env node
const [noun, ...args] = process.argv.slice(2);
const pages = args.includes("--paginate") && args.includes("--slurp");
const endpoint = args.find(arg => arg.startsWith("repos/"));
const allowed = new Set([endpoint, "--paginate", "--slurp", "--method", "GET"]);
const response = JSON.parse(process.env.MMW_WAYFINDER_RESPONSES)[endpoint];
if (noun !== "api" || args.some(arg => !allowed.has(arg)) || !response || response.fail || Array.isArray(response) !== pages) {
  console.error("Unexpected or failed read", args.join(" "));
  process.exit(1);
}
console.log(JSON.stringify(response));
`, { mode: 0o755 });
  return (...args) => spawnSync(process.execPath, [command, ...args], {
    encoding: "utf8", timeout: 5000,
    env: {
      ...process.env,
      PATH: [bin, process.env.PATH].join(delimiter),
      MMW_WAYFINDER_RESPONSES: JSON.stringify(responses),
    },
  });
}

function report(result) {
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("selects the first available decision ticket across pages in map order", t => {
  const paused = issue(11, "Held decision", ["wayfinder:task", "execution-paused"]);
  const claimed = issue(12, "Claimed decision", ["wayfinder:research"], { assignees: [{ login: "another" }] });
  const blocked = issue(13, "Blocked decision", ["wayfinder:grilling"], { issue_dependencies_summary: { blocked_by: 1 } });
  const first = issue(20, "Try the interface", ["wayfinder:prototype"]);
  const later = issue(18, "Answer another question", ["wayfinder:grilling"]);
  const execution = issue(14, "Implement a decision", ["mmw:ticket", "ready-for-agent"]);
  const foreignBlocker = { html_url: "https://github.com/example/other/issues/9", state: "open" };
  const run = github(t, {
    [`${root}/10`]: map,
    [`${root}/10/sub_issues?per_page=100`]: [[paused, claimed, blocked, execution], [first, later]],
    [`${root}/13/dependencies/blocked_by?per_page=100`]: [[{ html_url: url(9), state: "closed" }], [foreignBlocker]],
  });
  assert.deepEqual(report(run(url(10))), {
    status: "available", map: mapLink,
    ticket: { url: url(20), title: "Try the interface", type: "prototype" },
  });
});

test("a paused map keeps its decision frontier on hold", t => {
  const paused = issue(10, "Map", ["mmw:map", "execution-paused", "ready-for-agent"]);
  const available = issue(11, "Available decision", ["wayfinder:research"]);
  const run = github(t, {
    [`${root}/10`]: paused,
    [`${root}/10/sub_issues?per_page=100`]: [[available]],
    [`${root}/11`]: available,
    [`${root}/11/parent`]: paused,
  });
  const expected = { status: "map-paused", map: mapLink };
  assert.deepEqual(report(run(url(10))), expected);
  assert.deepEqual(report(run(url(11))), expected);
  assert.deepEqual(report(run("10", "--ticket", "11", "--repo", repo)), expected);
});

test("a named decision ticket reports its own open blocker instead of selecting a sibling", t => {
  const run = github(t, {
    [`${root}/10`]: map,
    [`${root}/10/sub_issues?per_page=100`]: [[issue(11, "Available decision", ["wayfinder:task"])]],
    [`${root}/12`]: issue(12, "Resolve access", ["wayfinder:grilling"], { issue_dependencies_summary: { blocked_by: 1 } }),
    [`${root}/12/parent`]: map,
    [`${root}/12/dependencies/blocked_by?per_page=100`]: [[{ html_url: url(9), state: "open" }]],
  });
  const expected = {
    status: "unavailable", map: mapLink,
    ticket: { url: url(12), title: "Resolve access", type: "grilling" },
    reason: "blocked", blockers: [url(9)],
  };
  assert.deepEqual(report(run(url(12))), expected);
  assert.deepEqual(report(run(url(10), "--ticket", url(12))), expected);
});

test("a named ticket cannot bypass its own pause or claim", t => {
  const run = github(t, {
    [`${root}/11`]: issue(11, "Paused", ["wayfinder:task", "execution-paused"]),
    [`${root}/11/parent`]: map,
    [`${root}/12`]: issue(12, "Claimed", ["wayfinder:task"], { assignees: [{ login: "another" }] }),
    [`${root}/12/parent`]: map,
  });
  assert.deepEqual(report(run(url(11))), {
    status: "unavailable", map: mapLink, ticket: { url: url(11), title: "Paused", type: "task" }, reason: "ticket-paused",
  });
  assert.deepEqual(report(run(url(12))), {
    status: "unavailable", map: mapLink, ticket: { url: url(12), title: "Claimed", type: "task" },
    reason: "claimed", assignees: ["another"],
  });
});

test("a ticket outside the requested map fails scope validation", t => {
  const run = github(t, {
    [`${root}/10`]: map,
    [`${root}/11`]: issue(11, "Other decision", ["wayfinder:task"]),
    [`${root}/11/parent`]: issue(20, "Other map", ["mmw:map"]),
  });
  const result = run(url(10), "--ticket", url(11));
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /does not belong to Wayfinder map https:\/\/github\.com\/example\/repo\/issues\/10/);
});

test("an empty frontier is distinct from incomplete or failed issue reads", t => {
  const endpoint = `${root}/10/sub_issues?per_page=100`;
  const empty = github(t, { [`${root}/10`]: map, [endpoint]: [[]] });
  assert.deepEqual(report(empty(url(10))), { status: "no-candidate", map: mapLink, unavailable: [] });
  for (const pages of [
    { fail: true },
    [[], { message: "Server error" }],
    [[issue(11, "Unknown claim", ["wayfinder:task"], { assignees: null })]],
  ]) {
    const run = github(t, { [`${root}/10`]: map, [endpoint]: pages });
    const result = run(url(10));
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.match(result.stderr, /Could not read sub_issues for https:\/\/github\.com\/example\/repo\/issues\/10/);
  }
});

test("a missing open blocker cannot turn a blocked decision into an available one", t => {
  const issueWithHiddenBlocker = issue(11, "Unknown blocker", ["wayfinder:task"], {
    issue_dependencies_summary: { blocked_by: 1 },
  });
  const run = github(t, {
    [`${root}/10`]: map,
    [`${root}/10/sub_issues?per_page=100`]: [[issueWithHiddenBlocker]],
    [`${root}/11/dependencies/blocked_by?per_page=100`]: [[]],
  });
  const result = run(url(10));
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /Could not confirm open blockers for https:\/\/github\.com\/example\/repo\/issues\/11/);
});
