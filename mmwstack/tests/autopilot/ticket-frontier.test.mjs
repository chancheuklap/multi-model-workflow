import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { queryFrontier } from "../../skills/mmw-mode/scripts/ticket-frontier.mjs";

const issue = (number, repo = "fixture/work") => `https://github.com/${repo}/issues/${number}`;
const pull = number => `https://github.com/fixture/work/pull/${number}`;
const code = { kind: "code", base: "project/integration", authorized: true };
const read = { kind: "read-only", authorized: true };
const batch = (items = [], complete = true) => ({ items, complete });
const ready = (blockers = [], fields = {}) => ({
  state: "OPEN", labels: ["mmw:ticket", "ready-for-agent"], blockers: batch(blockers), pulls: batch(), ...fields,
});
const merged = (number, base = code.base) => ({
  url: pull(number), state: "MERGED", base, head: "a".repeat(40), mergeCommit: "b".repeat(40),
});
const record = number => ({ head: "a".repeat(40), mergeCommit: "b".repeat(40), verdict: "PASS" });

test("the read-only URL query explains a blocker and keeps the stdin report contract", t => {
  const path = mkdtempSync(join(tmpdir(), "ticket-frontier-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  cpSync(fileURLToPath(new URL("./fixtures/gh", import.meta.url)), join(path, "gh"));
  const forge = join(path, "forge.json");
  const labels = ["mmw:ticket", "ready-for-agent"].map(name => ({ name }));
  const [dependent, prerequisite, paused] = [1, 2, 3].map(number => issue(number));
  writeFileSync(forge, JSON.stringify({ repository: "fixture/work", pulls: {}, events: [], issues: {
    1: { html_url: dependent, state: "open", labels, body: "", blockers: [2] },
    2: { html_url: prerequisite, state: "open", labels, body: "## Owner\n\nRead-only" },
    3: { html_url: paused, state: "open", labels: [...labels, { name: "execution-paused" }], body: "" },
  } }));
  const cli = fileURLToPath(new URL("../../skills/mmw-mode/scripts/query-ticket-frontier.mjs", import.meta.url));
  const run = (args, input) => {
    const result = spawnSync(process.execPath, [cli, ...args], { input, encoding: "utf8", timeout: 5000,
      env: { ...process.env, PATH: `${path}:${process.env.PATH}`, MMW_TEST_FORGE: forge } });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };

  const help = run(["--help"]);
  assert.match(help, /<ticket-url>/);
  for (const field of ["--github", "--previous", "--save", "tickets", "facts", "verification", "onBase"]) {
    assert.ok(help.includes(field), field);
  }
  const blocked = JSON.parse(run([dependent])).changes[0];
  assert.equal(blocked.status, "waiting");
  assert.equal(blocked.reasons[0].ticket, prerequisite);
  assert.match(blocked.reasons[0].message, /close.*prerequisite/i);
  const pause = JSON.parse(run([paused])).changes[0];
  assert.equal(pause.status, "excluded");
  assert.match(pause.reasons[0].message, /pause/i);
  const state = JSON.parse(readFileSync(forge, "utf8"));
  Object.assign(state.issues[2], { state: "closed", stateReason: "COMPLETED",
    body: "## Owner\n\nRead-only\n\n## Result\n\nConfirmed the expected result." });
  writeFileSync(forge, JSON.stringify(state));
  assert.equal(JSON.parse(run([dependent, "--base", code.base])).changes[0].status, "eligible");

  const input = { tickets: { [dependent]: read }, facts: { [dependent]: ready() } };
  const report = JSON.parse(run([], JSON.stringify(input)));
  assert.deepEqual(report, { changes: [{ ticket: dependent, status: "eligible", action: "assign-read-only", reasons: [] }] });
  const saved = JSON.parse(readFileSync(forge, "utf8"));
  assert.ok(saved.events.length > 0);
  assert.ok(saved.events.every(event => event.action === "read-issue"));
});

test("a general PASS cannot release a dependent that needs proof of the named deployment", async () => {
  const [prerequisite, dependent] = [1, 2].map(number => issue(number));
  const pr = merged(1);
  const deployment = "Deploy integration";
  const landing = {
    ...record(), type: "landing", ticket: prerequisite, pr: pr.url, target: code.base,
    watch: "PASS", watchRequired: true, deployment, deploymentSuccess: true,
    publication: pr.url + "#issuecomment-3",
  };
  const run = async fields => (await queryFrontier({
    tickets: { [prerequisite]: { ...code, authorized: false, deployment }, [dependent]: code },
    verification: { [pr.url]: record() },
    onBase: { [pr.url]: true },
    facts: {
      [prerequisite]: ready([], { state: "CLOSED", result: true, pulls: batch([pr]), delivery: { ...landing, ...fields } }),
      [dependent]: ready([prerequisite]),
    },
  })).report.changes[0];

  for (const fields of [
    {},
    { deploymentEvidence: pull(9) + "#issuecomment-42" },
    { deployment: "Preview", deploymentEvidence: pr.url + "#issuecomment-42" },
    { deploymentSuccess: undefined, deploymentEvidence: pr.url + "#issuecomment-42" },
    { deploymentEvidence: landing.publication },
  ]) {
    const row = await run(fields);
    assert.equal(row.status, "waiting", JSON.stringify(fields));
    assert.equal(row.reasons[0].code, "deployment-pending");
    assert.equal(row.reasons[0].ticket, prerequisite);
    assert.equal(row.reasons[0].reference, pr.url);
    assert.equal(row.reasons[0].deployment, deployment);
    assert.equal(row.reasons[0].mergeCommit, pr.mergeCommit);
  }
  assert.equal((await run({ watch: "FAIL", deploymentEvidence: pr.url + "#issuecomment-42" })).status, "eligible");
  assert.equal((await run({ watchRequired: null })).reasons[0].code, "deployment-requirement-unknown");
});

test("only a delivered correction with distinct source, owner and resolution releases dependents", async () => {
  const delivery = { ...record(1), type: "landing", verdict: "REPAIRED", pr: pull(1), ticket: issue(1), target: code.base,
    owner: "writer", reviewedHead: "c".repeat(40), originalOutcome: "FAIL",
    publication: pull(1) + "#issuecomment-1", resolution: pull(1) + "#issuecomment-2" };
  const run = async change => {
    const facts = { [issue(1)]: ready([], { state: "CLOSED", result: true, pulls: batch([merged(1)]),
      delivery: { ...delivery, ...change } }), [issue(2)]: ready([issue(1)]) };
    const result = await queryFrontier({ mode: "reconcile", tickets: { [issue(1)]: code, [issue(2)]: code } },
      { issues: async () => facts, mergeOnBase: async () => true });
    return result.eligible.map(row => row.ticket);
  };
  assert.deepEqual(await run({}), [issue(2)]);
  assert.deepEqual(await run({ originalOutcome: "PROJECT_REVIEW", publication: issue(8) }), [issue(2)]);
  for (const change of [{ resolution: delivery.publication }, { resolution: null }, { owner: "" },
    { reviewedHead: delivery.head }, { ticket: issue(2) }, { target: "main" }, { watchRequired: true }]) {
    assert.deepEqual(await run(change), []);
  }
});

test("a stale agent label cannot override a pause or a conflicting type", async () => {
  const ticket = issue(1);
  const check = async (labels, blockers = [], authorized = true) => {
    const facts = { [ticket]: ready(blockers, { labels }), [issue(2)]: ready() };
    const tickets = { [ticket]: { ...read, authorized }, [issue(2)]: { ...read, authorized: false } };
    return (await queryFrontier({ tickets, facts })).eligible.map(row => row.ticket);
  };
  const active = ["mmw:ticket", "ready-for-agent", "documentation"];
  assert.deepEqual(await check([...active, "execution-paused"]), []);
  assert.deepEqual(await check([...active, "mmw:spec"]), []);
  assert.deepEqual(await check(active, [], false), []);
  assert.deepEqual(await check(active, [issue(2)]), []);
  assert.deepEqual(await check(active), [ticket]);
});

test("the ticket frontier lists each eligible assignment and isolates incomplete evidence", async t => {
  const outside = issue(1, "fixture/prerequisites");
  const tickets = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [issue(i + 1), { ...code }]));
  tickets[issue(3)].reserved = true;
  tickets[issue(11)] = { kind: "human", authorized: false };
  tickets[issue(13)] = read;
  tickets[outside] = { kind: "read-only", authorized: false };
  const facts = {
    [issue(1)]: ready(), [issue(2)]: ready(), [issue(3)]: ready(),
    [issue(4)]: ready([], { labels: ["mmw:ticket", "ready-for-human"] }),
    [issue(5)]: ready([issue(6)]), [issue(6)]: ready([issue(5)]),
    [issue(7)]: ready([], { blockers: batch([], false) }),
    [issue(8)]: ready([], { state: "CLOSED", pulls: batch([merged(8, "main")]) }),
    [issue(9)]: ready([], { pulls: batch([merged(9)]) }),
    [issue(10)]: ready([], { state: "CLOSED" }),
    [issue(11)]: ready([], { state: "CLOSED", result: true }),
    [issue(12)]: ready([issue(8), issue(9), issue(10), issue(7)]),
    [issue(13)]: ready([issue(11), outside, issue(15)]),
    [issue(14)]: ready([issue(1)]),
    [issue(15)]: ready([], { state: "CLOSED", result: true, pulls: batch([merged(15)]) }),
    [outside]: ready([], { state: "CLOSED", result: true }),
  };
  const requests = [];
  const result = await queryFrontier({
    mode: "reconcile", tickets,
    completions: { [issue(11)]: true, [outside]: true },
    verification: { [pull(9)]: record(9), [pull(15)]: record(15) },
    assignments: { [issue(2)]: "native-owner" },
  }, {
    async issues(urls) {
      requests.push(urls);
      return Object.fromEntries(urls.map(url => [url, facts[url]]));
    },
    async mergeOnBase(pr) { return pr.url === pull(15); },
  });
  const rows = result.report.changes;
  assert.deepEqual(rows.filter(row => row.status === "eligible").map(row => row.ticket), [issue(1), issue(13)]);
  assert.equal(rows.find(row => row.ticket === issue(2)).owner, "native-owner");
  assert.deepEqual(Object.fromEntries(rows.filter(row => row.reasons.length).map(row => [row.ticket, row.reasons.map(({ code }) => code)])), {
    [issue(3)]: ["reserved"], [issue(4)]: ["not-ready"],
    [issue(5)]: ["dependency-cycle"], [issue(6)]: ["dependency-cycle"],
    [issue(7)]: ["incomplete-blockers"], [issue(8)]: ["wrong-base"],
    [issue(9)]: ["merged-issue-open"], [issue(10)]: ["undelivered"],
    [issue(12)]: ["wrong-base", "merged-issue-open", "undelivered", "incomplete-blockers"],
    [issue(14)]: ["prerequisite-open"],
  });
  assert.equal(requests.length, 2);
  assert.deepEqual(requests[1], [issue(11), outside]);
  t.diagnostic(JSON.stringify({ requests, modelOutput: result.report }));
});

test("native facts and confirmations use case-insensitive GitHub URL keys", async () => {
  const [readOnly, human, delivered, dependent, assigned, unconfirmed] = [1, 2, 3, 4, 5, 6].map(number => issue(number));
  const mixedCase = url => url.replace("/fixture/work/", "/Fixture/Work/");
  const pr = merged(3);
  const { report } = await queryFrontier({
    tickets: {
      [dependent]: code,
      [assigned]: read,
      [unconfirmed]: read,
      [human]: { kind: "human", authorized: false },
      [delivered]: { ...code, authorized: false },
    },
    facts: {
      [mixedCase(readOnly)]: ready([], { kind: "read-only", state: "CLOSED", result: true, readOnlyCompleted: true }),
      [mixedCase(human)]: ready([], { state: "CLOSED", result: true }),
      [mixedCase(delivered)]: ready([], { state: "CLOSED", result: true, pulls: batch([pr]) }),
      [mixedCase(dependent)]: ready([readOnly, human, delivered]),
      [assigned]: ready(),
      [unconfirmed]: ready([], { state: "CLOSED", result: true }),
    },
    completions: { [mixedCase(human)]: true },
    assignments: { [mixedCase(assigned)]: "native-owner" },
    verification: { [mixedCase(pr.url)]: record(3) },
    onBase: { [mixedCase(pr.url)]: true },
  });

  assert.deepEqual(report.changes.map(row => [row.ticket, row.status, row.owner, row.reasons[0]?.code]), [
    [dependent, "eligible", undefined, undefined],
    [assigned, "assigned", "native-owner", undefined],
    [unconfirmed, "waiting", undefined, "missing-recorded-result"],
  ]);
});

test("duplicate and delayed events emit no rows, and a changed issue refreshes only its dependents", async t => {
  const [a, b, c, unrelated] = [1, 2, 3, 15].map(number => issue(number));
  const tickets = Object.fromEntries([a, b, c].map(url => [url, read]));
  const facts = { [a]: ready(), [b]: ready([a]), [c]: ready() };
  const completions = { [a]: true };
  const requests = [];
  const reader = {
    async issues(urls) {
      requests.push(urls);
      return Object.fromEntries(urls.map(url => [url, facts[url]]));
    },
  };
  const initial = await queryFrontier({ mode: "reconcile", tickets, completions }, reader);
  requests.length = 0;
  facts[a] = ready([], { state: "CLOSED", result: true });
  const event = (previous, event) => queryFrontier({ mode: "event", tickets, previous, completions, event }, reader);
  const change = await event(initial.snapshot, { id: "a-3", serial: 3, tickets: [a] });
  assert.deepEqual(requests, [[a]]);
  assert.deepEqual(change.report.changes.map(row => [row.ticket, row.status]), [[a, "complete"], [b, "eligible"]]);
  requests.length = 0;
  const duplicate = await event(change.snapshot, { id: "a-3", serial: 3, tickets: [a] });
  const delayed = await queryFrontier({
    mode: "event", tickets, previous: duplicate.snapshot, completions,
    event: { id: "a-2", serial: 2, tickets: [a] },
    facts: { [a]: ready() },
  }, reader);
  const other = await event(delayed.snapshot, { id: "off-scope", tickets: [unrelated] });
  assert.deepEqual([duplicate.report, delayed.report, other.report], Array(3).fill({ changes: [] }));
  assert.deepEqual(requests, []);
  const cached = await queryFrontier({ mode: "known", ticket: b, tickets, previous: other.snapshot, completions }, reader);
  assert.deepEqual(cached.report.changes.map(row => [row.ticket, row.status]), [[b, "eligible"]]);
  assert.deepEqual(requests, []);
  const known = await queryFrontier({ mode: "known", ticket: b, tickets, previous: other.snapshot, stale: [a], completions }, reader);
  assert.deepEqual(requests, [[a]]);
  assert.deepEqual(known.report.changes.map(row => row.ticket), [b]);
  t.diagnostic(JSON.stringify({ known: known.report, changed: change.report, duplicate: duplicate.report, delayed: delayed.report, unrelated: other.report }));
});

test("the GitHub reader batches queries and keeps a failed later page local", async t => {
  const { githubReader } = await import("../../skills/mmw-mode/scripts/ticket-frontier-github.mjs");
  const [a, b, c] = [1, 2, 3].map(number => issue(number));
  const empty = { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } };
  const node = (url, blockedBy = empty, body = "") => ({
    url, state: "OPEN", body, labels: { ...empty, nodes: [{ name: "mmw:ticket" }, { name: "ready-for-agent" }] },
    blockedBy, closedByPullRequestsReferences: empty,
  });
  const queries = [];
  const github = githubReader(async args => {
    const query = args.at(-1).slice("query=".length);
    queries.push(query);
    assert.deepEqual(args.slice(0, 3), ["api", "graphql", "-f"]);
    assert.match(query, /^query \{/);
    if (query.includes('after: "page-two"')) {
      return { data: { i0: { issue: { blockedBy: null } } }, errors: [{ path: ["i0", "issue", "blockedBy"] }] };
    }
    return { data: {
      i0: { issue: node(a, { nodes: [{ url: c }], pageInfo: { hasNextPage: true, endCursor: "page-two" } }) },
      i1: { issue: node(b) },
    } };
  });
  const report = await queryFrontier({
    mode: "reconcile", tickets: { [a]: code, [b]: code },
    facts: { [c]: ready([], { state: "CLOSED", result: true }) },
  }, github);
  assert.deepEqual(report.report.changes.map(row => [row.ticket, row.status, row.reasons.map(p => p.code)]),
    [[a, "waiting", ["incomplete-blockers"]], [b, "eligible", []]]);
  assert.equal(queries.length, 2);
  assert.match(queries[0], /number: 1/);
  assert.match(queries[0], /number: 2/);
  t.diagnostic(JSON.stringify({ readCount: queries.length, modelOutput: report.report }));
});

test("a later cross-repository blocker and a recorded PR require a verified merge on the assigned trunk", async t => {
  const { githubReader } = await import("../../skills/mmw-mode/scripts/ticket-frontier-github.mjs");
  const a = issue(1);
  const foreign = issue(2, "fixture/prerequisites");
  const pr = "https://github.com/fixture/prerequisites/pull/4";
  const sha = "c".repeat(40);
  const head = "d".repeat(40);
  const ref = "project/foreign";
  const page = (nodes = [], after = null) => ({ nodes, pageInfo: { hasNextPage: after !== null, endCursor: after } });
  const issueNode = (url, extra = {}) => ({
    url, state: "OPEN", body: "", labels: page([{ name: "mmw:ticket" }, { name: "ready-for-agent" }]),
    blockedBy: page(), closedByPullRequestsReferences: page(), ...extra,
  });
  const requests = [];
  let status = "ahead";
  const reader = githubReader(async args => {
    requests.push(args);
    if (args[1] === "--method") return { status, base_commit: { sha }, merge_base_commit: { sha: status === "ahead" ? sha : "e".repeat(40) } };
    const query = args.at(-1);
    if (query.includes("pullRequest(number: 4)")) return { data: { i0: { pullRequest: {
      url: pr, state: "MERGED", body: "Refs #2", baseRefName: ref, headRefOid: head, mergeCommit: { oid: sha },
    } } } };
    if (query.includes("name: \"prerequisites\"")) return { data: { i0: { issue: issueNode(foreign, {
      state: "CLOSED", body: `## Handoff\n\n${pr}\n\n## Result\n\nDelivered.\n`,
    }) } } };
    if (query.includes('after: "more"')) {
      return { data: { i0: { issue: { blockedBy: page([{ url: foreign }]) } } } };
    }
    return { data: { i0: { issue: issueNode(a, { blockedBy: page([], "more") }) } } };
  });
  const input = {
    mode: "known", ticket: a, tickets: { [a]: code, [foreign]: { ...code, authorized: false, base: ref } },
    verification: { [pr]: { verdict: "PASS+NOTES", head, mergeCommit: sha } },
  };
  const found = await queryFrontier(input, reader);
  assert.deepEqual(found.report.changes.map(row => row.status), ["eligible"]);
  assert.equal(requests.length, 5);
  assert.equal(requests.at(-1).at(-1), `repos/fixture/prerequisites/compare/${sha}...project%2Fforeign?per_page=1`);
  status = "diverged";
  const diverged = await queryFrontier(input, reader);
  assert.equal(diverged.report.changes[0].reasons[0].code, "merge-outside-trunk");
  assert(requests.every(args => args[1] === "graphql" ? args.at(-1).startsWith("query=query {") : args[2] === "GET"));
  t.diagnostic(JSON.stringify({ reads: requests.length, present: found.report, diverged: diverged.report }));
});

test("a linked review for another ticket cannot satisfy an undelivered prerequisite", async () => {
  const { githubReader } = await import("../../skills/mmw-mode/scripts/ticket-frontier-github.mjs");
  const [first, prerequisite, dependent] = [10, 11, 12].map(number => issue(number));
  const [earlier, delivery] = [80, 81].map(number => pull(number));
  const page = (nodes = []) => ({ nodes, pageInfo: { hasNextPage: false, endCursor: null } });
  const node = (url, extra = {}) => ({
    url, state: "OPEN", body: "", labels: page([{ name: "mmw:ticket" }, { name: "ready-for-agent" }]),
    blockedBy: page(), closedByPullRequestsReferences: page(), ...extra,
  });
  const nodes = {
    10: node(first, { state: "CLOSED", body: `## Result\n\nDelivered via ${earlier}.` }),
    11: node(prerequisite, { state: "CLOSED" }),
    12: node(dependent, { blockedBy: page([{ url: prerequisite }]) }),
  };
  const pr = (url, state, ticket) => ({
    url, state, body: `## Why\n\nRefs #${ticket}`, baseRefName: code.base,
    headRefName: `feat/${ticket}-delivery`, headRefOid: "a".repeat(40),
    mergeCommit: state === "MERGED" ? { oid: "b".repeat(40) } : null,
  });
  const pulls = { 80: pr(earlier, "MERGED", 10), 81: pr(delivery, "OPEN", 11) };
  const reader = githubReader(async args => ({
    data: Object.fromEntries([...args.at(-1).matchAll(/(i\d+): repository[^\n]+\n\s+(issue|pullRequest)\(number: (\d+)\)/g)]
      .map(([, alias, type, number]) => [alias, { [type]: (type === "issue" ? nodes : pulls)[number] }])),
  }));
  const input = {
    tickets: { [first]: code, [prerequisite]: code, [dependent]: code },
    verification: { [earlier]: record(80), [delivery]: record(81) },
    onBase: { [earlier]: true, [delivery]: true },
  };
  for (const [reference, body] of [
    ["", "Refs #10"],
    [earlier, "Refs #10"],
    [`[Review](${earlier}#issuecomment-123)`, "Refs #10"],
    [earlier, `Refs #10. Incorporates lessons from [#11](${prerequisite}).`],
  ]) {
    pulls[80].body = body;
    nodes[11].body = `## Handoff\n\nDelivery PR ${delivery}\n\n${reference}\n\n## Result\n\nThe delivery PR is still open.`;
    const { report } = await queryFrontier(input, reader);
    assert.deepEqual(report.changes.map(row => [row.ticket, row.status]), [
      [first, "complete"], [prerequisite, "waiting"], [dependent, "waiting"],
    ]);
    assert.equal(report.changes[2].reasons[0].code, "undelivered");
  }
  pulls[81] = pr(delivery, "MERGED", 11);
  nodes[11].body = `## Result\n\nDelivered via ${delivery}.`;
  for (const body of [
    "Refs #11",
    "Delivers fixture/work#11",
    `## Why\n\n[Execution ticket #11](${prerequisite})`,
  ]) {
    pulls[81].body = body;
    const { report } = await queryFrontier(input, reader);
    assert.deepEqual(report.changes.map(row => [row.ticket, row.status]), [
      [first, "complete"], [prerequisite, "complete"], [dependent, "eligible"],
    ], body);
  }
  for (const body of ["<!-- Refs #11 -->", "~~~text\nRefs #11\n~~~", "Refs another/repository#11", "Refs #11. Closes #11"]) {
    pulls[81].body = body;
    const { report } = await queryFrontier(input, reader);
    assert.equal(report.changes[2].status, "waiting", body);
    assert.equal(report.changes[2].reasons[0].code, "undelivered", body);
  }
});

test("an authorized issue with no confirmed assignment kind leaves siblings available", async () => {
  const [unknown, sibling] = [1, 2].map(number => issue(number));
  const { report } = await queryFrontier({
    tickets: { [unknown]: { authorized: true }, [sibling]: read },
    facts: { [unknown]: ready(), [sibling]: ready() },
  });
  assert.deepEqual(report.changes.map(row => [row.ticket, row.status, row.reasons[0]?.code]),
    [[unknown, "waiting", "missing-assignment-kind"], [sibling, "eligible", undefined]]);
});

test("a stale prerequisite invalidates dependent admission after a trunk rewrite", async () => {
  const [prerequisite, dependent, sibling, unrelated] = [1, 2, 3, 4].map(number => issue(number));
  const pr = merged(1);
  const tickets = { [prerequisite]: { ...code, authorized: false }, [dependent]: code, [sibling]: code };
  const facts = {
    [prerequisite]: ready([], { state: "CLOSED", result: true, pulls: batch([pr]) }),
    [dependent]: ready([prerequisite]), [sibling]: ready(),
  };
  const verification = { [pr.url]: record() };
  const initial = await queryFrontier({ tickets, verification, facts, onBase: { [pr.url]: true } });
  assert.deepEqual(initial.report.changes.map(row => [row.ticket, row.status]), [[dependent, "eligible"], [sibling, "eligible"]]);
  const rewritten = await queryFrontier({
    mode: "event", tickets, verification, previous: initial.snapshot,
    event: { id: "trunk-rewrite", tickets: [unrelated] },
    stale: [prerequisite], facts: { [prerequisite]: facts[prerequisite] }, onBase: { [pr.url]: false },
  });
  assert.deepEqual(rewritten.report.changes.map(row => [row.ticket, row.status, row.reasons[0]?.code]),
    [[dependent, "waiting", "merge-outside-trunk"]]);
});

test("an automatically closed issue with a verified merge still needs Result recovery before dependents advance", async () => {
  const [landed, dependent, unrelated] = [1, 2, 3].map(number => issue(number));
  const facts = {
    [landed]: ready([], { state: "CLOSED", pulls: batch([merged(1)]) }),
    [dependent]: ready([landed]),
    [unrelated]: ready(),
  };
  const input = {
    tickets: { [landed]: code, [dependent]: code, [unrelated]: code },
    facts,
    verification: { [pull(1)]: record(1) },
    onBase: { [pull(1)]: true },
  };
  const before = await queryFrontier(input);
  assert.deepEqual(before.report.changes.map(row => [row.action, row.reasons[0]?.code]), [
    ["reconcile-completion", "missing-recorded-result"],
    ["complete-prerequisites", "missing-recorded-result"],
    ["check-admission", undefined],
  ]);
  const event = { id: "result-recovered", tickets: [landed] };
  const recovered = await queryFrontier({
    ...input, facts: { [landed]: { ...facts[landed], result: true } },
    mode: "event", previous: before.snapshot, event,
  });
  assert.deepEqual(recovered.report.changes.map(row => [row.ticket, row.status]), [
    [landed, "complete"], [dependent, "eligible"],
  ]);
  const replay = await queryFrontier({ ...input, facts: {}, mode: "event", previous: recovered.snapshot, event });
  assert.deepEqual(replay.report.changes, []);
});
