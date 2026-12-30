#!/usr/bin/env node
import fs from "node:fs";
import process from "node:process";

const VALID_KINDS = new Set(["spec", "ticket", "html", "research"]);
const CJK = /[\u3400-\u4dbf\u4e00-\u9fff]/;
const UNANCHORED_BACKREF = /(上述|以上|前述|如前所述|前面提到的|上面提到的|上面说的|这两个|\bthe above\b|\bas discussed\b|\bthese two\b|\bpoint \d+\b|\bsection \d+\b)/i;
const EXTERNAL_CDN = /(fonts\.googleapis\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)/i;
const TABLE_SEP = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/;
const CITATION_RE = /\[[^\]]+\]\((?:https?:\/\/|file:\/\/|\.?\.?\/|#)[^)]+\)|https?:\/\/\S+|(?:^|[\s([（])#\d+\b/;

const RESEARCH_MAX_PAYLOAD_CHARS = 60000;
const RESEARCH_MAX_CJK_SENTENCE_CHARS = 180;
const RESEARCH_MAX_EN_SENTENCE_WORDS = 45;
const RESEARCH_MAX_TABLE_COLS = 6;

const SPEC_REQUIRED_HEADINGS = [
	"problem statement",
	"solution",
	"user stories",
	"implementation decisions",
	"testing decisions",
	"out of scope",
];

const TICKET_REQUIRED_HEADINGS = [
	"Problem",
	"Agreed work",
	"Acceptance criteria",
];
const ATX_HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)/;
const THEMATIC_BREAK = /^ {0,3}([*_-])(?:[ \t]*\1){2,}[ \t]*$/;
const TASK_ITEM = /^ {0,3}(?:[-+*]|\d{1,9}[.)])[ \t]+\[[ xX]\][ \t]+(\S.*)$/;
const TASK_PLACEHOLDER = "<action or check and its expected result.>";
const TICKET_LABEL = "mmw:ticket";
const OTHER_TYPE_LABELS = [
	"mmw:problem", "mmw:spec", "mmw:map",
	"wayfinder:research", "wayfinder:prototype", "wayfinder:grilling", "wayfinder:task",
];
const QUEUE_LABELS = ["ready-for-agent", "ready-for-human", "needs-triage"];

function parseArgs(argv) {
	let kind = null;
	let file = null;
	let labels;
	let badLabels = false;
	for (let i = 0; i < argv.length; i++) {
		if (argv[i] === "--kind") {
			kind = argv[++i];
		} else if (argv[i] === "--labels") {
			const value = argv[++i];
			if (value === undefined || value.startsWith("--") || labels !== undefined) {
				badLabels = true;
			} else {
				labels = value.split(",").map((label) => label.trim()).filter(Boolean);
			}
		} else if (!file) {
			file = argv[i];
		}
	}
	if (!VALID_KINDS.has(kind) || !file || badLabels || (labels !== undefined && kind !== "ticket")) {
		console.error("Usage: node check-output.mjs --kind <spec|ticket|html|research> <file>");
		console.error("       node check-output.mjs --kind ticket --labels <comma-separated-labels> <file>");
		process.exit(2);
	}
	return { kind, file, labels };
}

function stripInlineCodeAndLinks(line) {
	return line
		.replace(/`[^`]*`/g, "code")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/https?:\/\/\S+/g, "");
}

function scanProseLine(file, lineNum, prose, problems) {
	const backMatch = prose.match(UNANCHORED_BACKREF);
	if (backMatch) {
		problems.push(`${file}:${lineNum}: clarity:unanchored_backref: unanchored reference "${backMatch[0]}"`);
	}
}

function checkWallOfText(proseLines, fail) {
	let paraText = "";
	let paraStart = 0;
	const flushPara = () => {
		if (paraText.length > 500) {
			fail(paraStart, "density:wall_of_text", `single prose paragraph is ${paraText.length} chars (max 500)`);
		}
		paraText = "";
		paraStart = 0;
	};
	for (const entry of proseLines) {
		const t = entry.raw;
		if (
			!t ||
			t.startsWith("#") ||
			t.startsWith("|") ||
			t.startsWith(">") ||
			t.startsWith("<!--") ||
			/^([-*+]|\d+[.)])\s+/.test(t) ||
			t === "---"
		) {
			flushPara();
			continue;
		}
		if (!paraStart) paraStart = entry.lineNum;
		paraText = paraText ? `${paraText} ${entry.prose}` : entry.prose;
	}
	flushPara();
}

function checkRunOnSentences(proseLines, fail) {
	for (const entry of proseLines) {
		const t = entry.raw;
		if (!t || t.startsWith("#") || t.startsWith("|") || t.startsWith(">") || t.startsWith("<!--") || t === "---") {
			continue;
		}
		const text = entry.prose
			.replace(/^([-*+]|\d+[.)])\s+/, "")
			.replace(/\*\*/g, "")
			.trim();
		if (!text) continue;
		const sentences = text.split(/[。！？!?]+|(?<![0-9])\.(?=\s|$)/);
		for (const rawSentence of sentences) {
			const sentence = rawSentence.trim();
			if (!sentence) continue;
			if (CJK.test(sentence)) {
				const compactLen = sentence.replace(/\s+/g, "").length;
				if (compactLen > RESEARCH_MAX_CJK_SENTENCE_CHARS) {
					fail(
						entry.lineNum,
						"research:run_on_sentence",
						`single CJK sentence is ${compactLen} chars (max ${RESEARCH_MAX_CJK_SENTENCE_CHARS}); split stacked clauses`,
					);
				}
			} else {
				const words = sentence.split(/\s+/).filter(Boolean).length;
				if (words > RESEARCH_MAX_EN_SENTENCE_WORDS) {
					fail(
						entry.lineNum,
						"research:run_on_sentence",
						`single English sentence is ${words} words (max ${RESEARCH_MAX_EN_SENTENCE_WORDS}); split stacked clauses`,
					);
				}
			}
		}
	}
}

function countTableCols(sepLine) {
	const trimmed = sepLine.trim().replace(/^\|/, "").replace(/\|$/, "");
	return trimmed.split("|").length;
}

function markdownStart(raw) {
	if (raw[0] === "---") {
		const endFm = raw.indexOf("---", 1);
		if (endFm !== -1) return endFm + 1;
	}
	return 0;
}

function* markdownEntries(raw, start, stripComments) {
	let fence = null;
	let inComment = false;

	for (let i = start; i < raw.length; i++) {
		let line = raw[i];
		if (inComment) {
			const end = line.indexOf("-->");
			if (end === -1) continue;
			inComment = false;
			line = line.slice(end + 3);
		}
		const lineNum = i + 1;
		const fenceMatch = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
		if (fence) {
			if (fenceMatch && fenceMatch[1][0] === fence.char && fenceMatch[1].length >= fence.len && !fenceMatch[2].trim()) {
				fence = null;
			}
			continue;
		}
		if (fenceMatch) {
			fence = { char: fenceMatch[1][0], len: fenceMatch[1].length };
			yield { lineNum, fenceInfo: fenceMatch[2].trim().toLowerCase() };
			continue;
		}

		if (stripComments) {
			line = line.replace(/<!--.*?(?:-->|$)/g, (comment) => {
				inComment = !comment.endsWith("-->");
				return "";
			});
		}
		yield { lineNum, line };
	}
}

function checkTicketSections(entries, fail) {
	const sections = new Map(TICKET_REQUIRED_HEADINGS.map((title) => [title.toLowerCase(), {
		title,
		line: 0,
		hasContent: false,
	}]));
	let section;
	for (const { line, lineNum } of entries) {
		if (line === undefined) continue;
		const heading = ATX_HEADING.exec(line);
		if (heading) {
			if (heading[1].length > 2) continue;
			const title = (heading[2] ?? "").replace(/(?:^|[ \t]+)#+[ \t]*$/, "").trim().toLowerCase();
			section = heading[1] === "##" ? sections.get(title) : undefined;
			if (section?.line) {
				fail(lineNum, "ticket:duplicate_section", `duplicate heading "## ${section.title}". Merge the sections under one heading`);
				section = undefined;
			} else if (section) {
				section.line = lineNum;
			}
			continue;
		}
		if (!section) continue;
		if (section.title === "Acceptance criteria") {
			const item = TASK_ITEM.exec(line);
			if (!item) continue;
			section.hasContent = true;
			if (item[1].trim().toLowerCase() === TASK_PLACEHOLDER) {
				fail(lineNum, "ticket:placeholder_checkbox", "## Acceptance criteria checkbox items must describe actual checks. Replace the template placeholder with the action and its expected result");
			}
		} else if (line.trim() && !/^(?: {4}| {0,3}[\t>])/.test(line) && !THEMATIC_BREAK.test(line)) {
			section.hasContent = true;
		}
	}
	for (const { title, line, hasContent } of sections.values()) {
		if (!line) {
			fail(1, "ticket:missing_section", `missing required section "## ${title}". Add that exact level-two heading and fill it in`);
		} else if (!hasContent) {
			if (title === "Acceptance criteria") {
				fail(line, "ticket:no_checkbox", "## Acceptance criteria needs checkbox items. Add a nonempty - [ ] action and its expected result outside examples");
			} else {
				const content = title === "Problem" ? "the problem to solve" : "the work agreed for this ticket";
				fail(line, "ticket:empty_section", `## ${title} is empty. Describe ${content}`);
			}
		}
	}
}

function checkTicketLabels(labels, fail) {
	if (!Array.isArray(labels) || !labels.every((label) => typeof label === "string")) {
		fail(1, "ticket:invalid_labels", "provide the GitHub labels as an array of label names");
		return;
	}
	const names = new Set(labels.map(label => label.trim().toLowerCase()));
	if (!names.has(TICKET_LABEL)) {
		fail(1, "ticket:missing_type_label", `missing the ${TICKET_LABEL} type label. Add ${TICKET_LABEL}`);
	}
	const otherTypes = OTHER_TYPE_LABELS.filter((label) => names.has(label));
	if (otherTypes.length > 0) {
		fail(1, "ticket:conflicting_type_labels", `remove conflicting type labels (${otherTypes.join(", ")}). Keep ${TICKET_LABEL} as the only type label`);
	}
	const queues = QUEUE_LABELS.filter((label) => names.has(label));
	if (names.has("execution-paused")) {
		if (queues.length) fail(1, "ticket:paused_queue", `remove queue labels while paused (${queues.join(", ")})`);
	} else if (queues.length === 0) {
		fail(1, "ticket:missing_queue_label", `missing a queue label. Add one of ${QUEUE_LABELS.join(", ")}`);
	} else if (queues.length > 1) {
		fail(1, "ticket:multiple_queue_labels", `multiple queue labels (${queues.join(", ")}). Keep only the queue label that applies`);
	}
}

export function validateTicket({ body, labels }, file = "ticket") {
	const problems = [];
	const fail = (line, rule, detail) => problems.push(`${file}:${line}: ${rule}: ${detail}`);
	if (typeof body === "string") checkMarkdown(file, "ticket", body, problems);
	else if (body !== undefined) fail(1, "ticket:invalid_body", "provide the ticket body as Markdown text");
	if (labels !== undefined) checkTicketLabels(labels, fail);
	return problems;
}

function checkMarkdown(file, kind, rawText, problems) {
	const raw = rawText.split(/\r?\n/);
	const fail = (line, rule, detail) => problems.push(`${file}:${line}: ${rule}: ${detail}`);
	const start = markdownStart(raw);
	const entries = Array.from(markdownEntries(raw, start, kind === "ticket"));
	const proseLines = [];
	const headings = [];
	let firstDividerIdx = -1;
	let mermaidLine = 0;
	let hasCitation = false;

	for (const { line, lineNum, fenceInfo } of entries) {
		if (line === undefined) {
			if (fenceInfo === "mermaid" && !mermaidLine) mermaidLine = lineNum;
			continue;
		}
		const i = lineNum - 1;

		if (firstDividerIdx === -1 && /^\s*---\s*$/.test(line)) {
			firstDividerIdx = i;
		}

		if (!hasCitation && CITATION_RE.test(line)) {
			hasCitation = true;
		}

		if (kind === "research" && i > start && TABLE_SEP.test(line) && raw[i - 1].includes("|")) {
			const cols = countTableCols(line);
			if (cols > RESEARCH_MAX_TABLE_COLS) {
				fail(
					lineNum - 1,
					"research:wide_table",
					`table has ${cols} columns (max ${RESEARCH_MAX_TABLE_COLS}); split wide parameter dumps into focused tables`,
				);
			}
		}

		const h2Match = line.match(/^##\s+(.+)$/);
		if (h2Match) {
			headings.push({ title: h2Match[1].trim().toLowerCase(), line: lineNum, idx: i });
		}

		const trimmed = line.trim();
		const stripped = stripInlineCodeAndLinks(trimmed);
		proseLines.push({ idx: i, lineNum, raw: trimmed, prose: stripped });

		if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("|") || trimmed.startsWith(">") || trimmed.startsWith("<!--")) {
			continue;
		}
		scanProseLine(file, lineNum, stripped, problems);
	}

	if (kind === "spec") {
		if (firstDividerIdx === -1) {
			fail(1, "spec:missing_top_brief", "missing --- divider separating top Owner Decision Brief from engineering contract");
		} else {
			const topSlice = raw.slice(start, firstDividerIdx);
			const nonEmptyTop = topSlice.filter((l) => l.trim() !== "" && !l.trim().startsWith("<!--"));
			if (nonEmptyTop.length === 0) {
				fail(1, "spec:missing_top_brief", "top Owner Decision Brief above --- is empty");
			}
			if (nonEmptyTop.length > 25) {
				fail(firstDividerIdx + 1, "spec:top_brief_over_25_lines", `top Owner Decision Brief has ${nonEmptyTop.length} non-empty lines (max 25)`);
			}
			const topText = topSlice.join("\n");
			const hasVisualOrTable = /```mermaid/i.test(topText) || /\|\s*---/.test(topText);
			if (!hasVisualOrTable) {
				fail(firstDividerIdx + 1, "spec:top_brief_no_visual_or_table", "top Owner Decision Brief needs a Mermaid diagram or compact summary table");
			}
		}

		const bodyHeadings = firstDividerIdx === -1
			? headings
			: headings.filter((h) => h.idx > firstDividerIdx);
		for (const req of SPEC_REQUIRED_HEADINGS) {
			if (!bodyHeadings.some((h) => h.title.includes(req))) {
				fail(1, "spec:missing_section", `missing required section "## ${req}" below ---`);
			}
		}

		checkWallOfText(proseLines, fail);
	}

	if (kind === "ticket") {
		checkTicketSections(entries, fail);
		if (mermaidLine) {
			fail(mermaidLine, "ticket:decorative_mermaid", "omit decorative Mermaid diagrams from agent-only execution tickets");
		}
	}

	if (kind === "research") {
		if (rawText.length > RESEARCH_MAX_PAYLOAD_CHARS) {
			fail(
				1,
				"research:payload_over_60k",
				`payload is ${rawText.length} chars (max ${RESEARCH_MAX_PAYLOAD_CHARS} for one GitHub issue body or comment); split by heading into research-part comments`,
			);
		}
		if (!hasCitation) {
			fail(1, "research:missing_citation", "missing clickable citation link or issue reference");
		}
		checkWallOfText(proseLines, fail);
		checkRunOnSentences(proseLines, fail);
	}
}

function isSmallUiIconSvg(openTag, innerHtml) {
	if (/\baria-hidden\s*=\s*["']true["']/i.test(openTag)) return true;
	if (/<(text|marker)\b|\bmarker-end\s*=/i.test(innerHtml)) return false;

	const widthMatch = openTag.match(/\bwidth\s*=\s*["']\s*(\d+(?:\.\d+)?)(?:px)?\s*["']/i);
	const heightMatch = openTag.match(/\bheight\s*=\s*["']\s*(\d+(?:\.\d+)?)(?:px)?\s*["']/i);
	if (widthMatch && heightMatch && Number(widthMatch[1]) <= 48 && Number(heightMatch[1]) <= 48) {
		return true;
	}

	const viewBoxMatch = openTag.match(/\bviewBox\s*=\s*["']\s*[-\d.]+\s+[-\d.]+\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*["']/i);
	if (viewBoxMatch && Number(viewBoxMatch[1]) <= 48 && Number(viewBoxMatch[2]) <= 48) {
		return true;
	}

	return false;
}

function hasDiagramSvg(rawText) {
	const svgBlocks = rawText.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi);
	let matchedBlock = false;
	for (const match of svgBlocks) {
		matchedBlock = true;
		if (!isSmallUiIconSvg(match[1] ?? "", match[2] ?? "")) {
			return true;
		}
	}
	if (!matchedBlock && /<svg[\s>]/i.test(rawText)) {
		return true;
	}
	return false;
}

function checkHtml(file, rawText, problems) {
	const fail = (line, rule, detail) => problems.push(`${file}:${line}: ${rule}: ${detail}`);

	if (!rawText.includes('data-theme="dark"') && !/prefers-color-scheme:\s*dark/i.test(rawText)) {
		fail(1, "html:missing_dark_theme", "HTML lacks dark-theme token support");
	}
	const cdnMatch = rawText.match(EXTERNAL_CDN);
	if (cdnMatch) {
		fail(1, "html:external_cdn", `external CDN dependency "${cdnMatch[0]}"`);
	}
	if (hasDiagramSvg(rawText) && !/legend/i.test(rawText)) {
		fail(1, "html:svg_without_legend", "SVG present without an accompanying legend element");
	}

	const blankScriptAndStylePreservingLineNumbers = rawText.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) =>
		m.replace(/[^\n]/g, " "),
	);
	const lines = blankScriptAndStylePreservingLineNumbers.split(/\r?\n/);
	for (let i = 0; i < lines.length; i++) {
		const visible = lines[i]
			.replace(/<!--[\s\S]*?-->/g, " ")
			.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, " code ")
			.replace(/<[^>]+>/g, " ")
			.replace(/\s+/g, " ")
			.trim();
		if (!visible) continue;
		const lineNum = i + 1;
		const backMatch = visible.match(UNANCHORED_BACKREF);
		if (backMatch) fail(lineNum, "clarity:unanchored_backref", `unanchored reference "${backMatch[0]}"`);
	}
}

if (import.meta.main) {
	const { kind, file, labels } = parseArgs(process.argv.slice(2));
	const rawText = fs.readFileSync(file, "utf8");
	const problems = kind === "ticket" ? validateTicket({ body: rawText, labels }, file) : [];
	if (kind === "html") checkHtml(file, rawText, problems);
	else if (kind !== "ticket") checkMarkdown(file, kind, rawText, problems);

	if (problems.length > 0) {
		for (const p of problems) console.error(p);
		process.exit(1);
	}
	console.log(`${kind}: 0 problems (${file})`);
}
