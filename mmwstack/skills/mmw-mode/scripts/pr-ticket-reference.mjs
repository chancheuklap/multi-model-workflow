const REFERENCE = /(?<![\w./#-])(?:(?:(close[sd]?|fix(?:e[sd])?|resolve[sd]?)|(refs?|part of))\b:?\s+)?(?:(?:([\w.-]+\/[\w.-]+))?#(\d+)|https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/issues\/(\d+))(?![\w/-])([ \t]*(?:remains open\b|继续开放))?/gi;
const BRANCH_TICKET = /^(?:feat|fix|docs|chore|refactor|test|ci|perf|revert)\/(\d+)-/;

export function branchTicket(head) {
	const match = head === null ? null : BRANCH_TICKET.exec(head);
	return match ? Number(match[1]) : null;
}

function markupEnd(text, start, link) {
	const end = link ? ")" : ">";
	let depth = 1;
	let quote = "";
	for (let i = start; i < text.length; i++) {
		const char = text[i];
		if (link && char === "\\") {
			i++;
		} else if (quote) {
			if (char === quote) quote = "";
		} else if (char === '"' || char === "'") {
			quote = char;
		} else if (link && char === "(") {
			depth++;
		} else if (char === end && --depth === 0) {
			return i;
		}
	}
	return text.length;
}

function visibleText(text) {
	let result = "";
	let cursor = 0;
	for (const match of text.matchAll(/<\/?[a-z][\w-]*(?=[\s/>])|\]\(/gi)) {
		if (match.index < cursor) continue;
		result += text.slice(cursor, match.index);
		const link = match[0] === "](";
		const start = match.index + match[0].length;
		const end = markupEnd(text, start, link);
		if (link) {
			const destination = text.slice(start, end).trimStart().split(/\s/, 1)[0];
			result += `](${destination})`;
		} else {
			result += " ";
		}
		cursor = end + 1;
	}
	return result + text.slice(cursor);
}

function authorProse(body) {
	const text = body.replace(/\r\n?/g, "\n")
		.replace(/<!--[\s\S]*?(?:-->|$)/g, " ")
		.replace(/<(blockquote|q|code|pre|script|style)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, " ");
	const prose = [];
	let fence = "";
	let quotedOrMetadata = false;
	let paragraphStart = true;
	for (const line of text.split("\n")) {
		const content = line.trimStart();
		if (fence) {
			if (content.startsWith(fence) && /^(`+|~+)\s*$/.test(content)) fence = "";
			continue;
		}
		if (!content) {
			quotedOrMetadata = false;
			paragraphStart = true;
			prose.push("");
			continue;
		}
		if (/^(?:>|\[[^\]]+\]:)/.test(content)) quotedOrMetadata = true;
		if (quotedOrMetadata || (paragraphStart && /^(?: {4}| {0,3}\t)/.test(line))) continue;
		const opening = /^(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})/.exec(content);
		if (opening) {
			fence = opening[1];
			paragraphStart = true;
			prose.push("");
			continue;
		}
		paragraphStart = false;
		prose.push(line);
	}
	return visibleText(prose.join("\n").replace(/(`+)[\s\S]*?\1/g, " "));
}

export function ticketReferences(body) {
	const prose = authorProse(body);
	return [...prose.matchAll(REFERENCE)].map((match) => {
		const [, closing, partial, shortRepo, shortNumber, urlRepo, urlNumber, open] = match;
		const startsStatement = /(?:^|[\n.。!?！？])[ \t]*(?:(?:[-*+]|\d+\.)[ \t]+)?\[?$/.test(prose.slice(0, match.index));
		return {
			closing: Boolean(closing),
			partial: startsStatement && Boolean(partial || open),
			slug: (shortRepo ?? urlRepo)?.toLowerCase(),
			number: Number(shortNumber ?? urlNumber),
		};
	});
}

export function isProjectBranch(branch) {
	return typeof branch === "string" && branch.startsWith("project/") && branch.length > "project/".length;
}

export function projectTicketLink(references, ticket, matchesRepository) {
	const matches = references.filter(({ number, slug }) => number === ticket && matchesRepository(slug));
	if (matches.some(ref => ref.closing)) return "closing";
	return matches.length ? "linked" : "missing";
}
