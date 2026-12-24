#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";

const ALLOW = { decision: "allow" };
const REFERENCE = /(?:\b(close[sd]?|fix(?:e[sd])?|resolve[sd]?)\b:?\s+)?(?:([\w.-]+\/[\w.-]+))?#(\d+)/gi;
const PROJECT_REFERENCE = /(?<![\w./#-])(?:(close[sd]?|fix(?:e[sd])?|resolve[sd]?)\b:?\s+)?(?:(?:([\w.-]+\/[\w.-]+))?#(\d+)|https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/issues\/(\d+))(?![\w/-])/gi;
const ISSUE_DESTINATION = /^(?:https:\/\/github\.com)?(\/[\w.-]+\/[\w.-]+\/issues\/\d+)\/?(?:[?#][^\s<>]*)?$/i;
const IGNORED_MARKUP = "\0";
const BRANCH_TICKET = /^(?:feat|fix|docs|chore|refactor|test|ci|perf|revert)\/(\d+)-/;
const PR_URL = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/\d+$/i;
const REMOTE_SLUG = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?\/?$/;
const PR_COMMANDS = [
	{ action: "merge", words: ["gh", "pr", "merge"] },
	{ action: "merge", words: ["origin", "pr", "merge"] },
	{ action: "create", words: ["gh", "pr", "create"] },
	{ action: "create", words: ["origin", "pr", "create"] },
	{ action: "edit", words: ["gh", "pr", "edit"] },
	{ action: "edit", words: ["origin", "pr", "edit"] },
];
const FLAGS_WITHOUT_FINAL_BODY = new Set(["--fill", "-f", "--fill-first", "--fill-verbose", "--web", "-w", "--editor", "-e"]);
const VALUE_FLAGS = new Map([
	["--title", "title"],
	["-t", "title"],
	["--base", "base"],
	["-B", "base"],
	["--body", "body"],
	["-b", "body"],
	["--body-file", "bodyFile"],
	["-F", "bodyFile"],
	["--head", "head"],
	["-H", "head"],
	["--repo", "repo"],
	["-R", "repo"],
]);

const UNKNOWN = null;
const join = (a, b) => (a === UNKNOWN || b === UNKNOWN ? UNKNOWN : a + b);

function readDelimiter(src, at) {
	let i = at;
	let delimiter = "";
	let quoted = false;
	while (i < src.length && !" \t\n;&|()<>".includes(src[i])) {
		if (src[i] === "'" || src[i] === '"') {
			const end = src.indexOf(src[i], i + 1);
			if (end === -1) throw new Error("unterminated quote");
			delimiter += src.slice(i + 1, end);
			quoted = true;
			i = end + 1;
		} else if (src[i] === "\\") {
			delimiter += src[i + 1] ?? "";
			quoted = true;
			i += 2;
		} else {
			delimiter += src[i++];
		}
	}
	return { delimiter, quoted, end: i };
}

function readDouble(src, at) {
	let value = "";
	let i = at + 1;
	while (i < src.length && src[i] !== '"') {
		if (src[i] === "\\" && src[i + 1] === "\n") {
			i += 2;
		} else if (src[i] === "\\" && /[$`"\\]/.test(src[i + 1] ?? "")) {
			value = join(value, src[i + 1]);
			i += 2;
		} else if (src[i] === "$" || src[i] === "`") {
			const expanded = readExpansion(src, i);
			value = join(value, expanded.value);
			i = expanded.end;
		} else {
			value = join(value, src[i++]);
		}
	}
	if (i >= src.length) throw new Error("unterminated quote");
	return { value, end: i + 1 };
}

function heredocText(commands) {
	const [only] = commands;
	const isCat = commands.length === 1 && only.words.length === 1 && only.words[0] === "cat";
	if (!isCat || only.heredocs.length === 0 || only.heredocs.includes(UNKNOWN)) return UNKNOWN;
	return only.heredocs.join("");
}

function readExpansion(src, at) {
	if (src[at] === "`") {
		let i = at + 1;
		while (i < src.length && src[i] !== "`") i += src[i] === "\\" ? 2 : 1;
		if (i >= src.length) throw new Error("unterminated backtick");
		return { value: UNKNOWN, end: i + 1 };
	}
	if (src[at + 1] !== "(") return { value: UNKNOWN, end: at + 1 };
	const inner = parse(src, at + 2, true);
	return { value: heredocText(inner.commands), end: inner.end };
}

function parse(src, start, nested) {
	const commands = [];
	const pending = [];
	let current = { words: [], heredocs: [] };
	let word = "";
	let inWord = false;
	let depth = 0;
	let i = start;

	const append = (text) => {
		inWord = true;
		word = join(word, text);
	};
	const endWord = () => {
		if (!inWord) return;
		current.words.push(word);
		word = "";
		inWord = false;
	};
	const endCommand = () => {
		endWord();
		if (current.words.length) commands.push(current);
		current = { words: [], heredocs: [] };
	};
	const readHeredocs = () => {
		for (const { delimiter, quoted, strip, into } of pending.splice(0)) {
			let body = "";
			for (;;) {
				if (i >= src.length) throw new Error("unterminated heredoc");
				const eol = src.indexOf("\n", i);
				const line = src.slice(i, eol === -1 ? src.length : eol);
				i = eol === -1 ? src.length + 1 : eol + 1;
				if ((strip ? line.replace(/^\t+/, "") : line) === delimiter) break;
				body += `${line}\n`;
			}
			into.push(!quoted && /[$`]/.test(body) ? UNKNOWN : body);
		}
	};

	while (i < src.length) {
		const c = src[i];
		if (c === "\n") {
			i++;
			readHeredocs();
			endCommand();
		} else if (c === " " || c === "\t" || c === "\r") {
			endWord();
			i++;
		} else if (c === "#" && !inWord) {
			while (i < src.length && src[i] !== "\n") i++;
		} else if (c === "&" || c === "|" || c === ";") {
			endCommand();
			i++;
		} else if (c === "(") {
			depth++;
			endCommand();
			i++;
		} else if (c === ")") {
			endCommand();
			if (nested && depth === 0) return { commands, end: i + 1 };
			depth--;
			i++;
		} else if (src.startsWith("<<", i) && src[i + 2] !== "<") {
			endWord();
			i += 2;
			const strip = src[i] === "-";
			if (strip) i++;
			while (src[i] === " " || src[i] === "\t") i++;
			const { delimiter, quoted, end } = readDelimiter(src, i);
			pending.push({ delimiter, quoted, strip, into: current.heredocs });
			i = end;
		} else if (c === "'") {
			const end = src.indexOf("'", i + 1);
			if (end === -1) throw new Error("unterminated quote");
			append(src.slice(i + 1, end));
			i = end + 1;
		} else if (c === '"') {
			const quoted = readDouble(src, i);
			append(quoted.value);
			i = quoted.end;
		} else if (c === "$" || c === "`") {
			const expanded = readExpansion(src, i);
			append(expanded.value);
			i = expanded.end;
		} else if (c === "\\") {
			if (src[i + 1] !== "\n") append(src[i + 1] ?? "");
			i += 2;
		} else {
			append(c);
			i++;
		}
	}
	if (nested) throw new Error("unterminated substitution");
	endCommand();
	return { commands, end: i };
}

const expandHome = (file) => (file === "~" || file.startsWith("~/") ? path.join(os.homedir(), file.slice(1)) : file);

function git(dir, args) {
	if (dir === null) return null;
	try {
		return execFileSync("git", ["-C", dir, ...args], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
			timeout: 5000,
		}).trim();
	} catch {
		return null;
	}
}

function defaultBranch(dir) {
	const ref = git(dir, ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"]);
	return ref?.startsWith("origin/") ? ref.slice("origin/".length) : null;
}

const currentBranch = (dir) => git(dir, ["branch", "--show-current"]) || null;

const slugOf = (remote) => (typeof remote === "string" ? (REMOTE_SLUG.exec(remote)?.[1].toLowerCase() ?? null) : null);

// A registry that cannot be read registers nothing, so every `--repo` command is then allowed.
function loadRegistry() {
	const file = process.env.HOOK_REGISTRY || path.join(os.homedir(), ".agents", "repos", "registry.json");
	try {
		const { home, repos } = JSON.parse(fs.readFileSync(file, "utf8"));
		return [home, ...repos].flatMap((entry) => {
			const slug = slugOf(entry?.remote);
			return slug && typeof entry.path === "string" ? [{ name: entry.name, path: expandHome(entry.path), slug }] : [];
		});
	} catch {
		return [];
	}
}

let registered;
const registry = () => (registered ??= loadRegistry());
const isRegistered = (slug) => registry().some((entry) => entry.slug === slug);

// The repository a command acts on: the registered one a `--repo` flag names, else the one in `dir`.
// `repoDir` is where its default branch is read. Null when the flag names an unregistered or unknown repository.
function resolveTarget(repo, dir) {
	if (repo === undefined) return { slug: slugOf(git(dir, ["remote", "get-url", "origin"])), repoDir: dir, flagged: false };
	const slug = typeof repo === "string" ? repo.toLowerCase() : null;
	const entry = registry().find((candidate) => candidate.slug === slug);
	return entry ? { slug, repoDir: entry.path, flagged: true } : null;
}

function readBodyFile(file, dir) {
	if (typeof file !== "string" || file === "-" || dir === null) return null;
	try {
		return fs.readFileSync(path.resolve(dir, file), "utf8");
	} catch {
		return null;
	}
}

function cdTarget(dir, args) {
	if (dir === null || args.length !== 2 || args[1] === UNKNOWN) return null;
	return path.resolve(dir, expandHome(args[1]));
}

function readFlags(args) {
	const given = {};
	for (let k = 0; k < args.length; k++) {
		const arg = args[k];
		if (typeof arg !== "string") {
			given.selector ??= null;
			continue;
		}
		const eq = arg.startsWith("--") ? arg.indexOf("=") : -1;
		const key = VALUE_FLAGS.get(eq === -1 ? arg : arg.slice(0, eq));
		if (key) given[key] = (eq === -1 ? args[++k] : arg.slice(eq + 1)) ?? null;
		else if (arg.startsWith("-R") && arg.length > 2) given.repo = arg.slice(2);
		else if (FLAGS_WITHOUT_FINAL_BODY.has(arg)) given.fill = true;
		else if (!arg.startsWith("-")) given.selector ??= arg;
	}
	return given;
}

// The body the command carries, or null when its text is not known before the command runs.
const commandBody = (given, dir) => (given.body !== undefined ? given.body : readBodyFile(given.bodyFile, dir));

// The branch a `gh pr create` opens the PR from: `--head`, else the checked-out branch.
function createHead(given, dir) {
	if (given.head === undefined) return currentBranch(dir);
	return given.head === null ? null : given.head.split(":").pop();
}

// The ticket number a branch named `<type>/<issue>-<slug>` carries, else null.
function branchTicket(head) {
	const match = head === null ? null : BRANCH_TICKET.exec(head);
	return match ? Number(match[1]) : null;
}

// "linked" when the body completes the ticket, "different" when it closes only other tickets, else "missing".
// Without a ticket number, any closing keyword counts as linked.
function judgeBody(body, ticket, target) {
	const references = [...body.matchAll(REFERENCE)].map(([, keyword, slug, number]) => ({
		closing: keyword !== undefined,
		slug: slug?.toLowerCase(),
		number: Number(number),
	}));
	const closesTicket = (ref) => {
		if (ticket === null) return ref.closing;
		if (ref.number !== ticket) return false;
		if (ref.slug === undefined || ref.slug === target.slug) return ref.closing;
		return isRegistered(ref.slug);
	};
	if (references.some(closesTicket)) return "linked";
	return references.some((ref) => ref.closing) ? "different" : "missing";
}

function denial(judgment, { action, phase, branch, ticket, head, selector }) {
	const merge = phase !== "after" && action === "edit" ? "This PR is retargeted onto" : "This PR merges into";
	const prefix = `${merge} the default branch \`${branch}\``;
	const line = ticket === null ? "a line `Closes #<issue>` for each issue this PR completes" : `a line \`Closes #${ticket}\``;
	const elsewhere = ticket === null ? "" : ` (name \`owner/repo#${ticket}\` instead when that ticket lives in another registered repository)`;
	let where = "to the body and run the command again";
	if (phase === "after") where = `to the PR body with \`gh pr edit ${selector ?? head ?? "<pr>"} --body-file <file>\`, keeping the PR's current text`;
	else if (action === "edit") where = "to the body that `--body` or `--body-file` sets, keeping the PR's current text, and run the command again";
	const fix = `Add ${line} ${where}${elsewhere}; handle this yourself without asking the owner.`;

	if (ticket === null) {
		return { decision: "deny", reason: `${prefix}, where GitHub closes issues from closing keywords, and the body has none.`, fix };
	}
	const reason =
		judgment === "different"
			? `${prefix}, and its body names a different ticket than #${ticket}, which branch \`${head}\` carries.`
			: `${prefix}, where GitHub closes issues from closing keywords, and the body does not close ticket #${ticket}, which branch \`${head}\` carries.`;
	return { decision: "deny", reason, fix };
}

function closingLinkParenthesis(text, start) {
	let depth = 1;
	for (let i = start + 1; i < text.length; i++) {
		if (text[i] === "\\") i++;
		else if (text[i] === "(") depth++;
		else if (text[i] === ")" && --depth === 0) return i;
	}
	return -1;
}

const linkLabel = (text) => text.trim().replace(/\s+/g, " ").toLowerCase();
function linkDestination(text) {
	const match = /^\s*(?:<([^<>]*)>|(\S+))/.exec(text);
	return match?.[1] ?? match?.[2] ?? "";
}

function issueDestination(destination) {
	const issue = ISSUE_DESTINATION.exec(destination);
	return issue ? `https://github.com${issue[1]}` : IGNORED_MARKUP;
}

function replaceMarkdownLinks(line, definitions) {
	const segments = [];
	const opens = [];
	const closes = new Map();
	for (const { index, 0: token } of line.matchAll(/\\.|[\[\]]/g)) {
		if (token === "[") opens.push(index);
		if (token === "]" && opens.length) closes.set(opens.pop(), index);
	}
	let rest = 0;
	for (const match of line.matchAll(/(?<!\\)!?\[/g)) {
		if (match.index < rest) continue;
		const open = match.index + match[0].length - 1;
		const close = closes.get(open);
		if (close === undefined) continue;
		const next = line[close + 1];
		let end = close;
		let destination;
		if (next === "(") {
			end = closingLinkParenthesis(line, close + 1);
			if (end === -1) continue;
			destination = linkDestination(line.slice(close + 2, end));
		} else {
			if (next === "[") {
				end = closes.get(close + 1);
				if (end === undefined) continue;
			}
			const hasReferenceLabel = end > close + 2;
			const referenceStart = hasReferenceLabel ? close + 2 : open + 1;
			const referenceEnd = hasReferenceLabel ? end : close;
			if (referenceEnd - referenceStart > 999) continue;
			destination = definitions.get(linkLabel(line.slice(referenceStart, referenceEnd)));
			if (destination === undefined) continue;
		}
		const reference = match[0].startsWith("!") ? IGNORED_MARKUP : issueDestination(destination);
		segments.push(line.slice(rest, match.index), " ", reference, " ");
		rest = end + 1;
	}
	return segments.join("") + line.slice(rest);
}

function projectReferenceText(body) {
	const prose = body.replace(/<!--[\s\S]*?(?:-->|$)|<(pre|code)\b[^>]*>[\s\S]*?<\/\1\s*>|^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\2[`~]*[ \t]*\r?$|(?![\s\S]))|(`+)[^\n]*?\3/gim, (part) =>
		part.includes("\n") ? `\n${IGNORED_MARKUP}\n` : IGNORED_MARKUP);
	const definitions = new Map();
	let atBlockStart = true;
	const lines = prose.split(/\r?\n/).map((line) => {
		if (!line.trim() || line === IGNORED_MARKUP) {
			atBlockStart = true;
			return line;
		}
		if (atBlockStart && /^(?: {4}| {0,3}\t)/.test(line)) return IGNORED_MARKUP;
		const definition = /^ {0,3}\[([^\]]+)\]:[ \t]*(.+)$/.exec(line);
		if (definition) {
			const label = linkLabel(definition[1]);
			if (!definitions.has(label)) definitions.set(label, linkDestination(definition[2]));
			return IGNORED_MARKUP;
		}
		atBlockStart = /^ {0,3}(?:#{1,6}(?:[ \t]|$)|(?:-+|=+)[ \t]*$)/.test(line);
		return line;
	});
	return lines.join("\n").split(/(\n[ \t]*\n)/).map((paragraph) =>
		replaceMarkdownLinks(paragraph, definitions)
		.replace(/<a\b([^>]*)>[\s\S]*?<\/a\s*>/gi, (_, attributes) => {
			const href = /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/i.exec(attributes);
			return ` ${issueDestination(href?.[1] ?? href?.[2] ?? href?.[3] ?? "")} `;
		})
		.replace(/<https?:\/\/[^<>\s]+>|https?:\/\/[^<>\s]+/gi, (url) =>
			issueDestination(url.startsWith("<") ? url.slice(1, -1) : url.replace(/[.,;:!?)\]]+$/, ""))
		)
	).join("");
}

function projectLinkDenial(body, { base, ticket, target, phase, head, selector }) {
	if (ticket === null) return null;
	const prose = projectReferenceText(body);
	const references = [...prose.matchAll(PROJECT_REFERENCE)]
		.filter(([, , shortRepo, shortNumber, urlRepo, urlNumber]) => {
			if (Number(shortNumber ?? urlNumber) !== ticket) return false;
			const slug = (shortRepo ?? urlRepo)?.toLowerCase();
			return slug === undefined || slug === target.slug || isRegistered(slug);
		});
	const closes = references.some(([, keyword]) => keyword !== undefined);
	if (!closes && references.length > 0) return null;

	const fixAt = phase === "after"
		? `Edit the saved body with \`gh pr edit ${selector} --body-file <file>\`.`
		: "Update the proposed body and run the command again.";
	return {
		decision: "deny",
		reason: closes
			? `The PR into project branch \`${base}\` uses a closing keyword for ticket #${ticket} from \`${head}\`.`
			: `The PR into project branch \`${base}\` is missing a reference to ticket #${ticket} from \`${head}\`.`,
		fix: `${fixAt} Use plain \`#${ticket}\` or \`owner/repo#${ticket}\` for that ticket and remove any closing keyword attached to it.`,
	};
}

function isProjectBranch(branch) {
	return typeof branch === "string" && branch.startsWith("project/") && branch.length > "project/".length;
}

function linkDenial(body, details) {
	if (details.base !== details.branch) return projectLinkDenial(body, details);
	const judgment = judgeBody(body, details.ticket, details.target);
	return judgment === "linked" ? null : denial(judgment, details);
}

const isValidSelector = (selector) => typeof selector === "string" && selector.length > 0 && !selector.startsWith("-");
const isBranchSelector = (selector) => isValidSelector(selector) && !/^\d+$/.test(selector) && !PR_URL.test(selector);

function parsePullRequest(value) {
	if (!value || typeof value !== "object") return null;
	const { body, baseRefName, headRefName, url, state } = value;
	if (typeof baseRefName !== "string" || typeof headRefName !== "string" || typeof body !== "string") return null;
	return { body, baseRefName, headRefName, url, state };
}

const GH_READ_TIMEOUT_MS = 3000;

// The PR as GitHub holds it, or null when it cannot be read within the hook's budget.
// For branch selectors, `gh pr view <branch>` finds only open PRs, so a non-timeout miss falls back to `gh pr list --state all`.
function readPullRequest(selector, target, dir) {
	const existingDir = dir && fs.existsSync(dir) ? dir : null;
	const cwd = existingDir ?? (target.repoDir && fs.existsSync(target.repoDir) ? target.repoDir : undefined);
	const needsRepoFlag = target.flagged || (existingDir === null && typeof target.slug === "string");
	const repoArgs = needsRepoFlag && target.slug ? ["--repo", target.slug] : [];
	const viewArgs = ["pr", "view", ...(selector === undefined ? [] : [selector]), ...repoArgs, "--json", "body,baseRefName,headRefName,url"];
	try {
		const output = execFileSync("gh", viewArgs, {
			cwd,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
			timeout: GH_READ_TIMEOUT_MS,
		});
		return parsePullRequest(JSON.parse(output));
	} catch (error) {
		if (error?.code === "ETIMEDOUT" || error?.killed || !isBranchSelector(selector)) return null;
	}
	const listArgs = ["pr", "list", "--head", selector, "--state", "all", "--limit", "1", ...repoArgs, "--json", "body,baseRefName,headRefName,url,state"];
	try {
		const output = execFileSync("gh", listArgs, {
			cwd,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
			timeout: GH_READ_TIMEOUT_MS,
		});
		const entries = JSON.parse(output);
		return Array.isArray(entries) ? parsePullRequest(entries[0]) : null;
	} catch {
		return null;
	}
}

function checkSavedPr(target, dir, selector) {
	const validSelector = isValidSelector(selector);
	const retry = validSelector ? { kind: "pr", cwd: dir ?? target.repoDir, repo: target.slug, selector } : null;
	const branch = defaultBranch(target.repoDir);
	const pr = validSelector ? readPullRequest(selector, target, dir) : null;
	if (!branch || !pr) return {
		decision: "deny",
		reason: `The saved PR ${selector ?? "(unknown)"} could not be verified.`,
		fix: "Read the PR from the forge and recheck its saved base, head and ticket link before handoff.",
		...(retry ? { retry } : { retries: [] }),
	};
	if (pr.state === "CLOSED" || (pr.baseRefName !== branch && !isProjectBranch(pr.baseRefName))) return ALLOW;
	if (typeof pr.url === "string") retry.selector = pr.url;
	const ticket = branchTicket(pr.headRefName);
	const failure = linkDenial(pr.body, {
		base: pr.baseRefName, phase: "after", branch, ticket, target, head: pr.headRefName, selector: retry.selector,
	});
	return failure ? { ...failure, retry } : ALLOW;
}

function checkPr(action, args, { dir, phase, prUrl }) {
	const given = readFlags(args);
	const namedRepo = typeof given.selector === "string" ? PR_URL.exec(given.selector)?.[1] : undefined;
	const target = resolveTarget(given.repo === undefined ? namedRepo : given.repo, dir);
	if (target === null) return ALLOW;

	const edit = action === "edit";
	if (action === "merge") return phase === "after" ? ALLOW : checkSavedPr(target, dir, given.selector ?? currentBranch(dir));
	if (phase === "after") {
		if (edit && given.base === undefined && given.body === undefined && given.bodyFile === undefined) return ALLOW;
		const url = typeof prUrl === "string" && PR_URL.exec(prUrl);
		if (url && url[1].toLowerCase() === target.slug) return checkSavedPr(target, dir, prUrl);
		const createSelector = createHead(given, dir) ?? (!target.flagged ? currentBranch(dir) : null);
		const selector = edit ? (given.selector === undefined ? currentBranch(dir) : given.selector) : createSelector;
		return checkSavedPr(target, dir, selector);
	}
	const branch = defaultBranch(target.repoDir);
	const base = given.base === undefined && !edit ? branch : given.base;
	if (branch === null || (base !== branch && !isProjectBranch(base))) return ALLOW;

	let head = edit ? null : createHead(given, dir);
	let body = given.fill ? null : commandBody(given, dir);
	// An edit that sets no body leaves the PR's current body in force, so that is the body to check.
	const keepsBody = edit && given.body === undefined && given.bodyFile === undefined;
	if (body === null && !keepsBody) return ALLOW;
	if (body === null || edit) {
		const selector = edit ? given.selector : head;
		if (selector === null) return ALLOW;
		const pr = readPullRequest(selector, target, dir);
		if (pr === null || (!edit && pr.baseRefName !== branch)) return ALLOW;
		body ??= pr.body;
		head ??= pr.headRefName;
	}

	const ticket = branchTicket(head);
	return linkDenial(body, { action, phase, base, branch, ticket, target, head }) ?? ALLOW;
}

function decide(event) {
	if (event.kind === "pr" && typeof event.cwd === "string") {
		const selector = event.selector == null ? null : String(event.selector);
		const isSavedRetry = event.harness === undefined && event.phase !== "after";
		if (isSavedRetry && !isValidSelector(selector)) return ALLOW;
		const target = resolveTarget(event.repo ?? undefined, event.cwd);
		return target ? checkSavedPr(target, event.cwd, selector) : ALLOW;
	}
	if (event.kind !== "shell" || typeof event.command !== "string" || typeof event.cwd !== "string") return ALLOW;
	const phase = event.phase === "after" ? "after" : "before";
	let dir = event.cwd;
	const commands = parse(event.command, 0, false).commands;
	const actionOf = (words) => PR_COMMANDS.find(pr => pr.words.every((word, k) => words[k] === word))?.action;
	const prUrl = event.prUrl && commands.filter(({ words }) => actionOf(words)).length === 1 ? event.prUrl : undefined;
	const failures = [];
	for (const { words } of commands) {
		if (words[0] === "cd") {
			dir = cdTarget(dir, words);
			continue;
		}
		const action = actionOf(words);
		if (!action) continue;
		const decision = checkPr(action, words.slice(3), { dir, phase, prUrl });
		if (decision.decision !== "deny") continue;
		if (phase === "before") return decision;
		failures.push(decision);
	}
	if (failures.length === 1) return failures[0];
	if (failures.length > 1) return {
		decision: "deny",
		reason: failures.map(failure => failure.reason).join("\n"),
		fix: failures.map(failure => failure.fix).join("\n"),
		retries: failures.flatMap(failure => failure.retry ? [failure.retry] : []),
	};
	return ALLOW;
}

function decideOrAllow() {
	try {
		return decide(JSON.parse(fs.readFileSync(0, "utf8")));
	} catch {
		return ALLOW;
	}
}

process.stdout.write(`${JSON.stringify(decideOrAllow())}\n`);
