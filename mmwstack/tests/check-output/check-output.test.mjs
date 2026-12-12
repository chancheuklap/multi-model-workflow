import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.resolve(__dirname, "../../skills/mmw-mode/scripts/check-output.mjs");

function runChecker(kind, filename, content) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-output-test-"));
	const file = path.join(dir, filename);
	fs.writeFileSync(file, content, "utf8");
	try {
		return spawnSync(process.execPath, [SCRIPT, "--kind", kind, file], {
			encoding: "utf8",
		});
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}

const CLEAN_SPEC = `# Batch invoice export

Merchants export up to 500 invoices in one background job.
🟦 Step · 🟩 Ready · ━━ Flow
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
- 中文“双引号”在中文语境下应当允许通过，同时 \`code — block: leverage\` 内的符号不误报。

\`\`\`sql
-- em dash — and colon: leverage inside fenced code are ignored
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
-- em dash — and leverage inside code fence are ignored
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
  /* em dash — and leverage inside style are ignored */
</style>
</head>
<body>
  <div class="legend" aria-label="图例">图例：正常路径</div>
  <svg viewBox="0 0 100 40"><rect x="2" y="2" width="96" height="36" /></svg>
  <p>中文“双引号”与干净说明文字正常通过。</p>
  <script>
    const note = "em dash — and the above inside script are ignored";
  </script>
</body>
</html>
`;

test("clean spec, ticket, and html fixtures exit 0 with zero diagnostics", () => {
	for (const [kind, name, content] of [
		["spec", "clean-spec.md", CLEAN_SPEC],
		["ticket", "clean-ticket.md", CLEAN_TICKET],
		["html", "clean.html", CLEAN_HTML],
	]) {
		const res = runChecker(kind, name, content);
		assert.equal(res.status, 0, `${kind} failed unexpectedly:\n${res.stderr}\n${res.stdout}`);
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

test("html fails on em dash in visible text, missing dark theme, external CDN, or svg without legend", () => {
	const withDash = CLEAN_HTML.replace("干净说明文字", "干净说明 — 文字");
	const r1 = runChecker("html", "dash.html", withDash);
	assert.equal(r1.status, 1);
	assert.match(r1.stderr, /unslop:long_dash/);

	const noDark = CLEAN_HTML.replace(':root[data-theme="dark"] { --bg: #111; }', "");
	const r2 = runChecker("html", "nodark.html", noDark);
	assert.equal(r2.status, 1);
	assert.match(r2.stderr, /html:missing_dark_theme/);

	const withCdn = CLEAN_HTML.replace("</head>", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter" /></head>');
	const r3 = runChecker("html", "cdn.html", withCdn);
	assert.equal(r3.status, 1);
	assert.match(r3.stderr, /html:external_cdn/);

	const noLegend = CLEAN_HTML.replace('<div class="legend" aria-label="图例">图例：正常路径</div>', "");
	const r4 = runChecker("html", "nolegend.html", noLegend);
	assert.equal(r4.status, 1);
	assert.match(r4.stderr, /html:svg_without_legend/);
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

test("shared prose checks catch unanchored back-references, AI tells, English curly quotes, and mid-sentence colons", () => {
	const badTicket = `${CLEAN_TICKET}
Per the above design, we will delve into this paradigm seamlessly.
Use \u201cEnglish curly quotes\u201d here: this colon joins two clauses.
请参考上述规则处理异常。
`;
	const res = runChecker("ticket", "bad-prose.md", badTicket);
	assert.equal(res.status, 1);
	assert.match(res.stderr, /clarity:unanchored_backref/);
	assert.match(res.stderr, /unslop:ai_vocab/);
	assert.match(res.stderr, /unslop:curly_quote/);
	assert.match(res.stderr, /unslop:mid_sentence_colon/);

	const leverageTicket = `${CLEAN_TICKET}
This refactor adds leverage by replacing four duplicate adapters with one seam.
`;
	const resLeverage = runChecker("ticket", "leverage-ok.md", leverageTicket);
	assert.equal(resLeverage.status, 0, `expected leverage to be allowed:\n${resLeverage.stderr}`);

	for (const phrase of ["如前所述，缓存会被覆盖。", "前面提到的方案存在竞态。", "上面说的配置需要先同步。"]) {
		const resZh = runChecker("ticket", "zh-backref.md", `${CLEAN_TICKET}\n${phrase}\n`);
		assert.equal(resZh.status, 1, `expected Chinese unanchored backref to fail: ${phrase}`);
		assert.match(resZh.stderr, /clarity:unanchored_backref/);
	}
});
