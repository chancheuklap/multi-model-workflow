import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const command = fileURLToPath(new URL("../../skills/mmw-mode/scripts/select-spec.mjs", import.meta.url));
const url = "https://github.com/example/repo/issues/9";
const updatedAt = "2026-12-28T09:15:00Z";
const body = [
  "## User stories",
  "### Recover a lost receipt",
  "Expected result: The original receipt survives.",
  "````markdown",
  "### A heading in an example",
  "```",
  "````",
  "### Another assignment",
  "Unrelated.".repeat(700),
  "## Implementation decisions",
  "### Shared constraint",
  "Cross-repository dependencies retain their original identity.",
  "## Testing decisions",
  "Recover the receipt after a restart.",
].join("\n");

function readSpec(args, issue = { url, updatedAt, body }) {
  const result = spawnSync(process.execPath, [command, ...args], {
    encoding: "utf8",
    input: JSON.stringify(issue),
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

const links = ["recover-a-lost-receipt", "shared-constraint", "testing-decisions"]
  .map(anchor => `${url}#${anchor}`);

test("a current selection returns the original story, the shared constraint, and the required proof", () => {
  const text = readSpec([updatedAt, ...links]);
  assert.match(text, /Expected result: The original receipt survives\./);
  assert.match(text, /Cross-repository dependencies retain their original identity\./);
  assert.match(text, /Recover the receipt after a restart\./);
  assert.match(text, /A heading in an example/);
  assert.doesNotMatch(text, /Another assignment/);
  assert.ok(Buffer.byteLength(text) < Buffer.byteLength(body));
});

test("no selection, a changed source, or a missing section returns the whole current original", () => {
  const changed = { url, updatedAt: "2026-12-28T09:16:00Z", body: body + "\nConfirm the original publisher." };
  assert.ok(readSpec([]).endsWith(body + "\n"));
  assert.ok(readSpec([updatedAt, ...links], changed).endsWith(changed.body + "\n"));
  assert.ok(readSpec([updatedAt, ...links, `${url}#renamed-section`]).endsWith(body + "\n"));
});

test("a cross-issue link or ambiguous heading cannot produce a partial parent", () => {
  const duplicate = { url, updatedAt, body: body + "\n### Shared constraint\nAlso retain launch history." };
  assert.ok(readSpec([updatedAt, ...links, "https://github.com/example/repo/issues/42#shared-constraint"])
    .endsWith(body + "\n"));
  assert.ok(readSpec([updatedAt, ...links], duplicate).endsWith(duplicate.body + "\n"));
});

test("when selection exceeds the original, return the original", () => {
  const issue = { url, updatedAt, body: "## Testing decisions\nKeep receipts." };
  assert.ok(readSpec([updatedAt, links[2]], issue).endsWith(issue.body + "\n"));
});

test("an approved selection survives a progress-only edit and falls back for a changed shared requirement", () => {
  const parent = { url, updatedAt, body: body + "\n## Handoff\nDelivery pending.\n" };
  const fingerprint = readSpec(["--fingerprint"], parent).trim();
  assert.match(fingerprint, /^[a-f0-9]{64}$/);
  const progressed = { ...parent, updatedAt: "2026-12-28T09:16:00Z", body: parent.body.replace("Delivery pending.", "PR opened.") };
  assert.doesNotMatch(readSpec([fingerprint, ...links], progressed), /Another assignment/);
  const changed = { ...progressed, body: progressed.body.replace("Cross-repository dependencies", "Cross-branch dependencies") };
  assert.ok(readSpec([fingerprint, ...links], changed).endsWith(changed.body + "\n"));
});

const ticketUrl = "https://github.com/example/repo/issues/10";
const parent = {
  url, updatedAt,
  title: "Receipt [source](https://github.com/example/repo/issues/42)",
  body: body.replace("### Shared constraint", "### Shared [constraint]") + "\n## Handoff\nDelivery pending.\n",
};
const anchors = ["recover-a-lost-receipt", "shared-constraint", "testing-decisions"];

function github(t) {
  const bin = mkdtempSync(join(tmpdir(), "mmw-select-spec-"));
  t.after(() => rmSync(bin, { force: true, recursive: true }));
  writeFileSync(join(bin, "gh"), `#!/usr/bin/env node
const [noun, verb, url, option, fields] = process.argv.slice(2);
const record = JSON.parse(process.env.MMW_SPEC_ISSUES)[url];
if (noun !== "issue" || verb !== "view" || option !== "--json" || !record) process.exit(1);
console.log(JSON.stringify(Object.fromEntries(fields.split(",").map(field => [field, record[field]]))));
`, { mode: 0o755 });
  return (args, ...issues) => spawnSync(process.execPath, [command, ...args], {
    encoding: "utf8", timeout: 5000,
    env: {
      ...process.env,
      PATH: [bin, process.env.PATH].join(delimiter),
      MMW_SPEC_ISSUES: JSON.stringify(Object.fromEntries(issues.map(issue => [issue.url, issue]))),
    },
  });
}

test("preparation prints a paste-ready Parent section and previews the same exact originals the reader retrieves", t => {
  const call = github(t);
  const prepared = call(["--prepare-parent", url, ...anchors], parent);
  assert.equal(prepared.status, 0, prepared.stderr);
  assert.equal(prepared.stdout, [
    "## Parent",
    "",
    String.raw`[Receipt \[source\]\(https://github.com/example/repo/issues/42\)](${url})`,
    "",
    `- [Recover a lost receipt](${links[0]})`,
    String.raw`- [Shared \[constraint\]](${links[1]})`,
    `- [Testing decisions](${links[2]})`,
    "",
    `Requirements fingerprint: \`${readSpec(["--fingerprint"], parent).trim()}\``,
    "",
  ].join("\n"));
  const ticket = { url: ticketUrl, updatedAt, body: prepared.stdout, parent: { url } };
  const originals = call(["--requirements", ticketUrl], ticket, parent);
  assert.equal(originals.status, 0, originals.stderr);
  const source = `Source: ${url} (${updatedAt})`;
  const selected = originals.stdout.slice(originals.stdout.indexOf(source));
  assert.ok(selected.startsWith(source));
  assert.ok(prepared.stderr.endsWith(selected));
  assert.match(selected, /Expected result: The original receipt survives\./);
  assert.match(selected, /Cross-repository dependencies retain their original identity\./);
  assert.match(selected, /Recover the receipt after a restart\./);
  assert.doesNotMatch(selected, /Another assignment|Delivery pending/);
});

test("preparation refuses repeated section anchors and keeps stdout empty", t => {
  const call = github(t);
  const refused = call(["--prepare-parent", url, anchors[0], anchors[0]], parent);
  assert.notEqual(refused.status, 0);
  assert.equal(refused.stdout, "");
  assert.match(refused.stderr, /distinct|repeated/i);
  assert.match(refused.stderr, /Use the full parent issue instead/);
});

const ambiguousParent = {
  ...parent,
  body: parent.body.replace("## Handoff", "### Shared [constraint]\nA second heading with the same anchor.\n## Handoff"),
};

test("preparation gives full-parent guidance without dumping the source for an unusable selection", t => {
  const call = github(t);
  const shortParent = { ...parent, body: "## Testing decisions\nRecover the receipt.\n## Result\nWork completed.\n" };
  const cases = [
    [[], parent, /heading anchors without #/],
    [["#testing-decisions"], parent, /heading anchors without #/],
    [["a-heading-in-an-example"], parent, /No requirements heading/],
    [["handoff"], parent, /No requirements heading/],
    [["shared-constraint"], ambiguousParent, /Multiple requirements headings/],
    [["testing-decisions"], shortParent, /no shorter than the parent requirements/],
  ];
  for (const [selection, issue, message] of cases) {
    const refused = call(["--prepare-parent", url, ...selection], issue);
    assert.notEqual(refused.status, 0, selection.join(" "));
    assert.equal(refused.stdout, "");
    assert.match(refused.stderr, message);
    assert.match(refused.stderr, /Use the full parent issue instead/);
    assert.doesNotMatch(refused.stderr, /Another assignment|Work completed/);
  }
});

test("the reader falls back to the full parent requirements when a prepared section becomes stale, missing, or ambiguous", t => {
  const call = github(t);
  const prepared = call(["--prepare-parent", url, ...anchors], parent);
  assert.equal(prepared.status, 0, prepared.stderr);
  const changedParent = {
    ...parent,
    updatedAt: "2026-12-29T09:16:00Z",
    body: parent.body.replace("Cross-repository dependencies", "Cross-branch dependencies"),
  };
  const ambiguousFingerprint = readSpec(["--fingerprint"], ambiguousParent).trim();
  const cases = [
    [prepared.stdout, changedParent, "Cross-branch dependencies"],
    [prepared.stdout.replace("#shared-constraint", "#renamed-section"), parent, "Cross-repository dependencies"],
    [prepared.stdout.replace(/[a-f0-9]{64}/, ambiguousFingerprint), ambiguousParent, "A second heading"],
  ];
  for (const [parentSection, currentParent, requirement] of cases) {
    const ticket = { url: ticketUrl, updatedAt, body: parentSection, parent: { url } };
    const originals = call(["--requirements", ticketUrl], ticket, currentParent);
    assert.equal(originals.status, 0, originals.stderr);
    assert.ok(originals.stdout.includes(requirement));
    assert.match(originals.stdout, /### Another assignment/);
    assert.doesNotMatch(originals.stdout, /Delivery pending/);
  }
});

test("shared requirements text ignores progress edits and retains changed scope", async () => {
  const { requirementsBody } = await import(command);
  const progress = "\n## Handoff\nA PR opened.\n## Result\nDelivery pending.";
  const oldScope = "## Agreed work\nRecover the original receipt.";
  const newScope = "## Agreed work\nRecover the receipt and its version history.";
  assert.equal(requirementsBody(oldScope + progress), oldScope);
  assert.equal(requirementsBody(oldScope + progress.replace("Delivery pending.", "Merged.")), oldScope);
  assert.equal(requirementsBody(newScope + progress), newScope);
});
