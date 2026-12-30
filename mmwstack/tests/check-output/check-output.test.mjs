import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateTicket } from "../../skills/mmw-mode/scripts/check-output.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.resolve(__dirname, "../../skills/mmw-mode/scripts/check-output.mjs");

function runChecker(kind, filename, content, ...options) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-output-test-"));
	const file = path.join(dir, filename);
	fs.writeFileSync(file, content, "utf8");
	try {
		return spawnSync(process.execPath, [SCRIPT, "--kind", kind, file, ...options], {
			encoding: "utf8",
		});
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}

const CLEAN_SPEC = `# Batch invoice export

Merchants export up to 500 invoices in one background job.
\`\`\`mermaid
flowchart LR
  A["Filter"] --> B["Export"]
\`\`\`
| In scope | Out of scope | Hard limits |
| --- | --- | --- |
| CSV and ZIP export | Tax calculation | Max 500 orders |

---

## Problem Statement

Merchants click each order one by one during month-end close.

## Solution

Merchants select a date range and export a batch in the background.

## User Stories

1. As a merchant, I want to export 500 orders at once, so that reconciliation finishes faster.
   Expected result: Clicking **Export Invoices** for 500 orders queues one job on \`invoice-export\`.

## Implementation Decisions

- Keep \`order_id\` snapshots fixed at submit time.
- 中文“双引号”与普通标点（包括破折号 — 与英文冒号: note）不应触发仪式报错。

\`\`\`sql
SELECT * FROM exports;
\`\`\`

## Testing Decisions

- Test 0, 1, 500, and 501 matched orders against Postgres and Redis.

## Out of Scope

- Tax rate calculation and custom column pickers.
`;

const CLEAN_TICKET = `# Add manual replay endpoint

## Problem

Tenant admins need an API endpoint to replay failed ERP order webhooks.

## Agreed work

Expose \`POST /api/tenants/:tenantId/webhook-dead-letters/:id/replay\` with atomic SQL claim and audit logging.

\`\`\`sql
UPDATE webhook_dead_letters SET status = 'replaying' WHERE status = 'pending';
\`\`\`

## Acceptance criteria

- [ ] Happy path HTTP 200 updates \`status\` to \`replayed\` and writes one \`audit_logs\` row.
- [ ] Concurrent dual-POST requests return one 202 and one 409 Conflict with zero double-sends.
`;

const CLEAN_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  :root { --bg: #fff; }
  :root[data-theme="dark"] { --bg: #111; }
</style>
</head>
<body>
  <div class="legend" aria-label="图例">图例：正常路径</div>
  <svg viewBox="0 0 100 40"><rect x="2" y="2" width="96" height="36" /></svg>
  <p>中文“双引号”与干净说明文字正常通过。</p>
  <script>
    const note = "the above inside script is ignored";
  </script>
</body>
</html>
`;

const CLEAN_RESEARCH = `<!-- research-part: 1/1 | updated: 2026-12-16 -->
## Question

How do venue fees affect a $10,000 spot-futures arbitrage leg?

- **Date:** 2026-12-16
- **Source:** [Venue fee schedule](https://example.com/fees) and #28

## Top-line summary

Maker fees are 0.02% ($2 per $10,000 leg) and taker fees are 0.05% ($5 per $10,000 leg). Opening and closing both legs as a taker costs $20 per round trip.

## Fee comparison

| Venue | Product | Maker | Taker | Funding | Settlement |
| --- | --- | --- | --- | --- | --- |
| Venue A | Perp | 0.02% | 0.05% | 8h | USDC |
| Venue B | Spot | 0.01% | 0.04% | None | USD |

- 正常术语（例如 competitive landscape、Substrate、paradigm）与正常标点（—、:）不触发仪式误报。
`;

test("clean spec, ticket, html, and research fixtures exit 0 with zero diagnostics", () => {
	for (const [kind, name, content] of [
		["spec", "clean-spec.md", CLEAN_SPEC],
		["ticket", "clean-ticket.md", CLEAN_TICKET],
		["html", "clean.html", CLEAN_HTML],
		["research", "clean-research.md", CLEAN_RESEARCH],
	]) {
		const res = runChecker(kind, name, content);
		assert.equal(res.status, 0, `${kind} failed unexpectedly:\n${res.stderr}\n${res.stdout}`);
		assert.equal(res.stderr, "");
		assert.match(res.stdout, new RegExp(`^${kind}: 0 problems`));
	}
});

test("spec fails when top Owner Decision Brief is missing, over 25 non-empty lines, or lacks visual/table", () => {
	const noDivider = CLEAN_SPEC.replace("\n---\n", "\n");
	const r1 = runChecker("spec", "no-divider.md", noDivider);
	assert.equal(r1.status, 1);
	assert.match(r1.stderr, /spec:missing_top_brief/);

	const longLines = Array.from({ length: 26 }, (_, i) => `Line ${i + 1} summary item.`).join("\n");
	const overLimit = `${longLines}\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n---\n${CLEAN_SPEC.split("\n---\n")[1]}`;
	const r2 = runChecker("spec", "long-brief.md", overLimit);
	assert.equal(r2.status, 1);
	assert.match(r2.stderr, /spec:top_brief_over_25_lines/);

	const noVisual = `# Title\n\nPlain sentence only.\n\n---\n${CLEAN_SPEC.split("\n---\n")[1]}`;
	const r3 = runChecker("spec", "no-visual.md", noVisual);
	assert.equal(r3.status, 1);
	assert.match(r3.stderr, /spec:top_brief_no_visual_or_table/);
});

test("spec fails when missing canonical heading or containing >500-char prose paragraph", () => {
	const missingSec = CLEAN_SPEC.replace("## Out of Scope", "## Extra Notes");
	const r1 = runChecker("spec", "missing-sec.md", missingSec);
	assert.equal(r1.status, 1);
	assert.match(r1.stderr, /spec:missing_section/);

	const wall = "Word ".repeat(115).trim() + ".";
	const withWall = CLEAN_SPEC.replace("Merchants click each order one by one during month-end close.", wall);
	const r2 = runChecker("spec", "wall.md", withWall);
	assert.equal(r2.status, 1);
	assert.match(r2.stderr, /density:wall_of_text/);
});

test("ticket fails on missing required heading, missing checkbox, or decorative mermaid block", () => {
	const noBox = CLEAN_TICKET.replace(/- \[ \] /g, "- ");
	const r1 = runChecker("ticket", "no-box.md", noBox);
	assert.equal(r1.status, 1);
	assert.match(r1.stderr, /ticket:no_checkbox/);

	const withMermaid = `${CLEAN_TICKET}\n\`\`\`mermaid\nflowchart LR\n  A --> B\n\`\`\`\n`;
	const r2 = runChecker("ticket", "mermaid-ticket.md", withMermaid);
	assert.equal(r2.status, 1);
	assert.match(r2.stderr, /ticket:decorative_mermaid/);

	const noAgreed = CLEAN_TICKET.replace("## Agreed work", "## Notes");
	const r3 = runChecker("ticket", "no-agreed.md", noAgreed);
	assert.equal(r3.status, 1);
	assert.match(r3.stderr, /ticket:missing_section/);
});

test("ticket requires a nonempty task item within Acceptance criteria", () => {
	const prefix = CLEAN_TICKET.split("## Acceptance criteria")[0];
	for (const [name, before, criteria] of [
		["earlier section", "- [ ] Replay manually.\n", ""],
		["later section", "", "## Handoff\n\n- [ ] Replay manually."],
		["top-level heading", "", "# Notes\n\n- [ ] Replay manually."],
		["fenced example", "", "```markdown\n- [ ] Replay manually.\n```"],
		["commented example", "", "<!--\n- [ ] Replay manually.\n-->"],
		["quoted example", "", "> - [ ] Replay manually."],
		["empty item", "", "- [ ]    "],
	]) {
		const result = runChecker("ticket", "no-criterion.md", `${prefix}${before}\n## Acceptance criteria\n\n${criteria}\n`);
		assert.equal(result.status, 1, name);
		assert.match(result.stderr, /ticket:no_checkbox/);
	}

	for (const item of [
		"- [ ] Replay returns HTTP 200.",
		"* [x] Replay returns HTTP 200.",
		"+ [X] Replay returns HTTP 200.",
		"1. [ ] Replay returns HTTP 200.",
		"1) [x] Replay returns HTTP 200.",
	]) {
		const result = runChecker("ticket", "criterion.md", `${prefix}## Acceptance criteria\n\n${item}\n`);
		assert.equal(result.status, 0, result.stderr);
	}
});

test("ticket rejects the Acceptance criteria template placeholder", () => {
	const prefix = CLEAN_TICKET.split("## Acceptance criteria")[0];
	const placeholder = "* [x] <Action or check and its expected result.>";
	for (const criteria of [placeholder, `1. [ ] Replay returns HTTP 200.\n\n${placeholder}`]) {
		const result = runChecker("ticket", "template-criterion.md", `${prefix}## Acceptance criteria\n\n${criteria}\n`);
		assert.equal(result.status, 1);
		assert.match(result.stderr, /## Acceptance criteria.*checkbox items.*placeholder/);
	}
});

test("ticket requires exactly one nonempty Problem, Agreed work, and Acceptance criteria heading", () => {
	const wrongHeading = CLEAN_TICKET.replace("## Problem", "## Problem statement");
	const wrong = runChecker("ticket", "wrong-heading.md", wrongHeading);
	assert.equal(wrong.status, 1);
	assert.match(wrong.stderr, /missing required section.*## Problem/);

	const duplicatedHeading = `${CLEAN_TICKET}\n## ACCEPTANCE CRITERIA\n\n- [ ] Replay returns HTTP 200.\n`;
	const duplicate = runChecker("ticket", "duplicated-heading.md", duplicatedHeading);
	assert.equal(duplicate.status, 1);
	assert.match(duplicate.stderr, /duplicate.*## Acceptance criteria/);

	const emptySections = "## Problem\n\n## Agreed work\n\n## Acceptance criteria\n";
	const empty = runChecker("ticket", "empty-sections.md", emptySections);
	assert.equal(empty.status, 1);
	assert.match(empty.stderr, /## Problem is empty/);
	assert.match(empty.stderr, /## Agreed work is empty/);
	assert.match(empty.stderr, /## Acceptance criteria.*checkbox items/);

	const examplesOnly = "## Problem\n\n---\n\n## Agreed work\n\n<!-- Describe it here. -->\n\n~~~md\nExample description.\n~~~\n\n## Acceptance criteria\n- [ ] Replay returns HTTP 200.";
	const examples = runChecker("ticket", "examples-only.md", examplesOnly);
	assert.equal(examples.status, 1);
	assert.match(examples.stderr, /## Problem is empty/);
	assert.match(examples.stderr, /## Agreed work is empty/);

	const caseInsensitive = CLEAN_TICKET.replace("## Agreed work", "## AGREED WORK ##");
	const valid = runChecker("ticket", "valid-heading.md", caseInsensitive);
	assert.equal(valid.status, 0, valid.stderr);
});

test("ticket CLI checks the type and queue labels when supplied", () => {
	for (const queue of ["ready-for-agent", "ready-for-human", "needs-triage"]) {
		const valid = runChecker("ticket", "ticket.md", CLEAN_TICKET, "--labels", `mmw:ticket, ${queue},bug`);
		assert.equal(valid.status, 0, valid.stderr);
	}

	for (const [labels, message] of [
		["ready-for-agent", /missing.*mmw:ticket/],
		["mmw:ticket,mmw:spec,ready-for-agent", /remove.*mmw:spec/i],
		["mmw:ticket,wayfinder:task,ready-for-agent", /remove.*wayfinder:task/i],
		["mmw:ticket", /missing a queue label/],
		["mmw:ticket,ready-for-agent,needs-triage", /multiple queue labels/],
		["", /missing a queue label/],
	]) {
		const result = runChecker("ticket", "ticket.md", CLEAN_TICKET, "--labels", labels);
		assert.equal(result.status, 1, `labels: ${labels}`);
		assert.match(result.stderr, message);
	}
});

test("a paused ticket keeps its type and repository labels but has no queue", () => {
	const labels = ["mmw:ticket", "execution-paused", "documentation"];
	assert.deepEqual(validateTicket({ labels }), []);
	for (const queue of ["ready-for-agent", "ready-for-human", "needs-triage"]) {
		assert.match(validateTicket({ labels: [...labels, queue] }).join("\n"), /ticket:paused_queue/);
	}
	assert.match(validateTicket({ labels: ["execution-paused"] }).join("\n"), /ticket:missing_type_label/);
});

test("draft and publication checks agree on visible prose, diagrams and GitHub label case", () => {
	const labels = ["MMW:Ticket", "Ready-For-Agent", "bug"];
	for (const [body, error] of [
		[CLEAN_TICKET + "\n\nAs discussed, accept it.\n", "clarity:unanchored_backref"],
		[CLEAN_TICKET + "\n\n```mermaid\ngraph LR\n```\n", "ticket:decorative_mermaid"],
	]) {
		const draft = runChecker("ticket", "draft.md", body, "--labels", labels.join(","));
		assert.equal(draft.status, 1);
		assert.ok(draft.stderr.includes(error));
		const errors = validateTicket({ body, labels });
		assert.equal(errors.length, 1);
		assert.ok(errors[0].includes(error));
	}
	assert.deepEqual(validateTicket({ body: CLEAN_TICKET, labels }), []);
	assert.equal(runChecker("ticket", "draft.md", CLEAN_TICKET, "--labels", labels.join(",")).status, 0);
});

test("validateTicket checks each supplied input independently and only skips undefined", () => {
	assert.deepEqual(validateTicket({}), []);
	assert.deepEqual(validateTicket({ body: CLEAN_TICKET }), []);
	assert.deepEqual(validateTicket({ labels: ["mmw:ticket", "ready-for-agent", "bug"] }), []);
	assert.match(validateTicket({ body: "" }).join("\n"), /## Problem/);
	assert.match(validateTicket({ labels: [] }).join("\n"), /missing a queue label/);
	assert.match(validateTicket({ body: null }).join("\n"), /Markdown text/);
	assert.match(validateTicket({ labels: null }).join("\n"), /array of label names/);

	const problems = validateTicket({ body: "", labels: ["mmw:ticket"] });
	assert.ok(problems.some((problem) => problem.includes("## Problem")));
	assert.ok(problems.some((problem) => problem.includes("missing a queue label")));
});

test("html fails on missing dark theme, external CDN, or svg without legend", () => {
	const noDark = CLEAN_HTML.replace(':root[data-theme="dark"] { --bg: #111; }', "");
	const r1 = runChecker("html", "nodark.html", noDark);
	assert.equal(r1.status, 1);
	assert.match(r1.stderr, /html:missing_dark_theme/);

	const withCdn = CLEAN_HTML.replace("</head>", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter" /></head>');
	const r2 = runChecker("html", "cdn.html", withCdn);
	assert.equal(r2.status, 1);
	assert.match(r2.stderr, /html:external_cdn/);

	const noLegend = CLEAN_HTML.replace('<div class="legend" aria-label="图例">图例：正常路径</div>', "");
	const r3 = runChecker("html", "nolegend.html", noLegend);
	assert.equal(r3.status, 1);
	assert.match(r3.stderr, /html:svg_without_legend/);
});

test("html allows small inline UI icon SVGs without a legend while still requiring legends for diagram SVGs", () => {
	const iconsOnly = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  :root { --bg: #fff; }
  :root[data-theme="dark"] { --bg: #111; }
</style>
</head>
<body>
  <button type="button">
    <svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 12h16" /></svg>
    <span>导出</span>
  </button>
  <svg aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" /></svg>
</body>
</html>
`;
	const rIcons = runChecker("html", "icons-only.html", iconsOnly);
	assert.equal(rIcons.status, 0, `icon-only HTML failed unexpectedly:\n${rIcons.stderr}`);

	const diagramNoLegend = iconsOnly.replace(
		"</body>",
		'<svg viewBox="0 0 600 240"><rect x="10" y="10" width="120" height="48" /><text x="20" y="36">Step A</text></svg>\n</body>',
	);
	const rDiagram = runChecker("html", "diagram-nolegend.html", diagramNoLegend);
	assert.equal(rDiagram.status, 1);
	assert.match(rDiagram.stderr, /html:svg_without_legend/);
});

test("research fails on >60k payload, wall of text, run-on CJK/EN sentences, >6-col table, or missing citation", () => {
	const huge = `${CLEAN_RESEARCH}\n${"- Short line.\n".repeat(4500)}`;
	const rHuge = runChecker("research", "huge.md", huge);
	assert.equal(rHuge.status, 1);
	assert.match(rHuge.stderr, /research:payload_over_60k/);

	const wall = `${CLEAN_RESEARCH}\n${"Short sentence here. ".repeat(30)}\n`;
	const rWall = runChecker("research", "wall.md", wall);
	assert.equal(rWall.status, 1);
	assert.match(rWall.stderr, /density:wall_of_text/);

	const longCjkBullet = `${CLEAN_RESEARCH}\n- ${"资金费率按八小时结算且受盘口深度与标记价格偏差共同影响，".repeat(8)}导致净收益波动。\n`;
	const rCjk = runChecker("research", "long-cjk.md", longCjkBullet);
	assert.equal(rCjk.status, 1);
	assert.match(rCjk.stderr, /research:run_on_sentence/);

	const longEn = `${CLEAN_RESEARCH}\n${"word ".repeat(50).trim()}.\n`;
	const rEn = runChecker("research", "long-en.md", longEn);
	assert.equal(rEn.status, 1);
	assert.match(rEn.stderr, /research:run_on_sentence/);

	const wideTable = `${CLEAN_RESEARCH}\n| C1 | C2 | C3 | C4 | C5 | C6 | C7 |\n| --- | --- | --- | --- | --- | --- | --- |\n| 1 | 2 | 3 | 4 | 5 | 6 | 7 |\n`;
	const rWide = runChecker("research", "wide-table.md", wideTable);
	assert.equal(rWide.status, 1);
	assert.match(rWide.stderr, /research:wide_table/);

	const noCite = "## Question\n\nWhat is the fee?\n\nMaker fee is 0.02%.\n";
	const rNoCite = runChecker("research", "no-cite.md", noCite);
	assert.equal(rNoCite.status, 1);
	assert.match(rNoCite.stderr, /research:missing_citation/);
});

test("shared prose checks catch unanchored back-references and do not fire retired typography/vocab rituals", () => {
	const ritualOk = `${CLEAN_TICKET}
This competitive landscape note — with \u201cEnglish curly quotes\u201d and a colon: paradigm shift — passes cleanly.
`;
	const resOk = runChecker("ticket", "ritual-ok.md", ritualOk);
	assert.equal(resOk.status, 0, `retired rituals should not fail:\n${resOk.stderr}`);

	const badRef = `${CLEAN_TICKET}
Per the above design, please follow this rule.
`;
	const resRef = runChecker("ticket", "bad-ref.md", badRef);
	assert.equal(resRef.status, 1);
	assert.match(resRef.stderr, /clarity:unanchored_backref/);

	for (const phrase of ["如前所述，缓存会被覆盖。", "前面提到的方案存在竞态。", "上面说的配置需要先同步。"]) {
		const resZh = runChecker("ticket", "zh-backref.md", `${CLEAN_TICKET}\n${phrase}\n`);
		assert.equal(resZh.status, 1, `expected Chinese unanchored backref to fail: ${phrase}`);
		assert.match(resZh.stderr, /clarity:unanchored_backref/);
	}

	const htmlExemptions = CLEAN_HTML.replace(
		"</head>",
		"<style>/* the above inside style is ignored */</style>\n</head>",
	).replace(
		"</body>",
		"<!-- 如前所述 inside comment is ignored -->\n<code>the above inside code is ignored</code>\n</body>",
	);
	const resHtmlClean = runChecker("html", "exempt-backref.html", htmlExemptions);
	assert.equal(resHtmlClean.status, 0, `exempt HTML backrefs should pass:\n${resHtmlClean.stderr}`);
	assert.equal(resHtmlClean.stderr, "");

	for (const visible of ["<p>Per the above summary, retry fails.</p>", "<p>如前所述，缓存会被覆盖。</p>"]) {
		const resHtmlBad = runChecker("html", "visible-backref.html", CLEAN_HTML.replace("</body>", `${visible}\n</body>`));
		assert.equal(resHtmlBad.status, 1, `expected visible HTML backref to fail: ${visible}`);
		assert.match(resHtmlBad.stderr, /clarity:unanchored_backref/);
	}
});
