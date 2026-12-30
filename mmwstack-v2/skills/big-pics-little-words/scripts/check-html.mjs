#!/usr/bin/env node
import fs from "node:fs";
import process from "node:process";

const UNANCHORED_BACKREF = /(上述|以上|前述|如前所述|前面提到的|上面提到的|上面说的|这两个|\bthe above\b|\bas discussed\b|\bthese two\b|\bpoint \d+\b|\bsection \d+\b)/i;
const EXTERNAL_CDN = /(fonts\.googleapis\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)/i;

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

const [file] = process.argv.slice(2);
if (!file) {
	console.error("Usage: node check-html.mjs <file.html>");
	process.exit(2);
}
const problems = [];
checkHtml(file, fs.readFileSync(file, "utf8"), problems);
if (problems.length > 0) {
	for (const problem of problems) console.error(problem);
	process.exit(1);
}
console.log(`html: 0 problems (${file})`);
