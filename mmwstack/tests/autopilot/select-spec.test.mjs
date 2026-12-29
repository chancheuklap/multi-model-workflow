import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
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
