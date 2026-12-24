export const HIDDEN_MARKUP = "\0";
const INLINE_LITERAL = "\x01";

const LIST_MARKER = /^(?:[-+*]|\d{1,9}[.)])(?: {1,4}(?=\S)| +$|$)/;
const FENCE = /^(`{3,}|~{3,})(.*)$/;
const BLOCK_END = /^(?:#{1,6}(?:\s|$)|(?:=+|-+)[ \t]*$)/;
const HTML_BLOCK = /^<\/?(?:address|article|aside|blockquote|details|dialog|div|dl|fieldset|figure|footer|form|h[1-6]|header|hr|li|main|nav|ol|p|section|summary|table|tbody|td|th|thead|tr|ul)(?=[\s/>]|$)/i;
const LITERAL_OPEN = /\x60+|<!--|<!\[CDATA\[|<\?|<![A-Z]+\b|<(pre|code|script|style|textarea)\b[^>]*>/i;

function expandTabs(line) {
	let column = 0;
	return line.replace(/[^\t]*\t/g, (part) => {
		column += part.length - 1;
		const spaces = 4 - column % 4;
		column += spaces;
		return part.slice(0, -1) + " ".repeat(spaces);
	});
}

function markdownContainer(line, lists) {
	const expanded = expandTabs(line);
	let depth = 0;
	let origin = 0;
	let offset = 0;
	let opensItem = false;

	while (true) {
		const indent = /^ */.exec(expanded.slice(offset))[0].length;
		const start = offset + indent;
		const content = expanded.slice(start);
		const levels = (lists[depth] ??= []);
		const column = start - origin;
		if (content && offset === origin) {
			while (levels.at(-1) > column) levels.pop();
		}
		const listIndent = levels.at(-1) ?? 0;
		const relativeIndent = column - listIndent;
		if (relativeIndent <= 3 && content.startsWith(">")) {
			depth++;
			origin = start + (content.startsWith("> ") ? 2 : 1);
			offset = origin;
			opensItem = false;
			continue;
		}
		const marker = relativeIndent <= 3 ? LIST_MARKER.exec(content)?.[0] : null;
		if (marker) {
			offset = start + marker.length;
			levels.push(offset - origin);
			opensItem = true;
			continue;
		}
		return { content, depth, column, listIndent, relativeIndent, opensItem };
	}
}

function literalCloser(opener, tag) {
	if (tag) return new RegExp(`</${tag}[ \\t]*>`, "i");
	if (opener === "<!--") return /-->/;
	if (opener === "<![CDATA[") return /\]\]>/;
	if (opener === "<?") return /\?>/;
	return />/;
}

function maskLineLiterals(line, state) {
	let remaining = line;
	let visible = "";
	while (remaining) {
		if (state.closer) {
			const close = state.closer.exec(remaining);
			if (!close) return visible + HIDDEN_MARKUP;
			remaining = remaining.slice(close.index + close[0].length);
			state.closer = null;
			visible += HIDDEN_MARKUP;
			continue;
		}

		const opener = LITERAL_OPEN.exec(remaining);
		if (!opener) return visible + remaining;
		const [token, tag] = opener;
		visible += remaining.slice(0, opener.index);
		remaining = remaining.slice(opener.index + token.length);
		if (token[0] === "`") {
			const delimiter = [...remaining.matchAll(/`+/g)].find(run => run[0].length === token.length);
			if (!delimiter) {
				visible += token;
				continue;
			}
			remaining = remaining.slice(delimiter.index + delimiter[0].length);
			visible += INLINE_LITERAL;
			continue;
		}

		const closer = literalCloser(token, tag);
		const close = closer.exec(remaining);
		if (close) {
			remaining = remaining.slice(close.index + close[0].length);
			visible += tag?.toLowerCase() === "code" ? INLINE_LITERAL : HIDDEN_MARKUP;
		} else {
			state.closer = closer;
			return visible + HIDDEN_MARKUP;
		}
	}
	return visible;
}

function maskMultilineCode(entries) {
	let start = 0;
	while (start < entries.length) {
		let end = start;
		while (entries[end]?.text?.trim() && !entries[end].text.includes(HIDDEN_MARKUP)) end++;
		if (end - start > 1) {
			const paragraph = entries.slice(start, end).map(entry => entry.text).join("\n");
			const runs = [...paragraph.matchAll(/`+/g)];
			const nextWithLength = new Map();
			const closes = [];
			for (let i = runs.length - 1; i >= 0; i--) {
				const length = runs[i][0].length;
				closes[i] = nextWithLength.get(length);
				nextWithLength.set(length, i);
			}
			let cursor = 0;
			let visible = "";
			for (let i = 0; i < runs.length; i++) {
				if (closes[i] === undefined) continue;
				const open = runs[i].index;
				const close = runs[closes[i]];
				const endOfCode = close.index + close[0].length;
				visible += paragraph.slice(cursor, open) + paragraph.slice(open, endOfCode).replace(/[^\n]+/g, INLINE_LITERAL);
				cursor = endOfCode;
				i = closes[i];
			}
			(visible + paragraph.slice(cursor)).split("\n").forEach((text, index) => { entries[start + index].text = text; });
		}
		start = end + 1;
	}
}

export function markdownContent(lines) {
	const entries = [];
	const lists = [];
	const html = {};
	let fence = null;
	let rawHtml = null;
	let atBlockStart = true;
	let previousContainer = "";
	for (const line of lines) {
		const entry = { text: null };
		entries.push(entry);
		const candidateLists = fence ? lists.map(levels => [...levels]) : lists;
		const block = markdownContainer(line, candidateLists);
		const { content, depth, column, listIndent, relativeIndent, opensItem } = block;
		const container = `${depth}:${listIndent}`;
		if (container !== previousContainer) atBlockStart = true;
		if (rawHtml && (depth < rawHtml.depth || (depth === rawHtml.depth && content && column < rawHtml.listIndent))) {
			rawHtml = null;
		}
		if (html.closer) {
			entry.text = maskLineLiterals(line, html);
			atBlockStart = true;
			continue;
		}
		const fenceMatch = relativeIndent <= 3 ? FENCE.exec(content) : null;
		if (fence && depth >= fence.depth && (!content || depth > fence.depth || column >= fence.listIndent)) {
			if (depth === fence.depth && !opensItem && column - fence.listIndent <= 3
				&& fenceMatch?.[1][0] === fence.marker[0] && fenceMatch[1].length >= fence.marker.length && !fenceMatch[2].trim()) {
				fence = null;
			}
			continue;
		}
		if (fence) markdownContainer(line, lists);
		fence = null;
		lists.length = depth + 1;
		previousContainer = container;

		if (!content) {
			rawHtml = null;
			atBlockStart = true;
			entry.text = line;
		} else if (rawHtml || HTML_BLOCK.test(content)) {
			rawHtml ??= { depth, listIndent };
			atBlockStart = true;
			maskLineLiterals(line, html);
		} else if (atBlockStart && relativeIndent >= 4) {
			continue;
		} else if (fenceMatch && (fenceMatch[1][0] === "~" || !fenceMatch[2].includes("`"))) {
			fence = { marker: fenceMatch[1], depth, listIndent };
			entry.fenceInfo = fenceMatch[2].trim();
			atBlockStart = true;
		} else {
			entry.text = maskLineLiterals(line, html);
			atBlockStart = BLOCK_END.test(content) || entry.text.replaceAll(HIDDEN_MARKUP, "").trim() === "";
		}
	}
	maskMultilineCode(entries);
	return entries;
}
