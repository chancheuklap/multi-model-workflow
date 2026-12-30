import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect, test } from "bun:test";

const repoRoot = resolve(import.meta.dir, "../../../..");
const mmwstackRoot = join(repoRoot, "mmwstack");

function walkMarkdownFiles(dir: string): string[] {
	const results: string[] = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === "node_modules" || entry.name === ".git") continue;
		const fullPath = join(dir, entry.name);
		if (entry.isDirectory()) {
			results.push(...walkMarkdownFiles(fullPath));
		} else if (entry.isFile() && entry.name.endsWith(".md")) {
			results.push(fullPath);
		}
	}
	return results;
}

function stripFencedBlocks(text: string): string {
	const out: string[] = [];
	let fence: { char: string; len: number } | null = null;
	for (const line of text.split(/\r?\n/)) {
		const match = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
		if (fence) {
			if (match && match[1][0] === fence.char && match[1].length >= fence.len && !match[2].trim()) {
				fence = null;
			}
			continue;
		}
		if (match) {
			fence = { char: match[1][0], len: match[1].length };
			continue;
		}
		out.push(line);
	}
	return out.join("\n");
}

function stripInlineCode(text: string): string {
	let result = "";
	let i = 0;
	while (i < text.length) {
		if (text[i] !== "`") {
			result += text[i++];
			continue;
		}
		let ticks = 0;
		while (text[i + ticks] === "`") ticks++;
		const closer = text.indexOf("`".repeat(ticks), i + ticks);
		if (closer === -1) {
			result += text.slice(i, i + ticks);
			i += ticks;
			continue;
		}
		i = closer + ticks;
	}
	return result;
}

function slugifyHeading(heading: string): string {
	return heading
		.trim()
		.toLowerCase()
		.replace(/`([^`]*)`/g, "$1")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/[^\p{L}\p{N}\s-]/gu, "")
		.replace(/\s+/g, "-");
}

function collectAnchors(filePath: string): Set<string> {
	const stripped = stripFencedBlocks(readFileSync(filePath, "utf8"));
	const counts = new Map<string, number>();
	const anchors = new Set<string>();
	for (const line of stripped.split(/\r?\n/)) {
		const match = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
		if (!match) continue;
		const base = slugifyHeading(match[1]);
		const seen = counts.get(base) ?? 0;
		counts.set(base, seen + 1);
		anchors.add(seen === 0 ? base : `${base}-${seen}`);
	}
	return anchors;
}

test("all relative markdown links and heading anchors resolve across maintained docs, skills, and agents", () => {
	const mdFiles = [
		join(repoRoot, "AGENTS.md"),
		join(repoRoot, "README.md"),
		join(mmwstackRoot, "README.md"),
		...walkMarkdownFiles(join(repoRoot, ".agents/skills")),
		...walkMarkdownFiles(join(mmwstackRoot, "docs")),
		...walkMarkdownFiles(join(mmwstackRoot, "skills")),
		...walkMarkdownFiles(join(mmwstackRoot, "agents")),
	];

	const relativeLinkRe = /(?<!!)\[[^\]]+\]\(([^)\s]+?\.md)(?:#([^)\s]+))?\)/g;
	const sameFileAnchorRe = /(?<!!)\[[^\]]+\]\(#([^)\s]+)\)/g;
	const anchorCache = new Map<string, Set<string>>();
	const anchorsOf = (filePath: string): Set<string> => {
		let anchors = anchorCache.get(filePath);
		if (!anchors) {
			anchors = collectAnchors(filePath);
			anchorCache.set(filePath, anchors);
		}
		return anchors;
	};

	const brokenLinks: string[] = [];
	const brokenAnchors: string[] = [];

	for (const file of mdFiles) {
		const relFile = file.replace(`${repoRoot}/`, "");
		const stripped = stripInlineCode(stripFencedBlocks(readFileSync(file, "utf8")));

		for (const match of stripped.matchAll(relativeLinkRe)) {
			const target = match[1];
			const anchor = match[2];
			if (/^https?:\/\/|^mailto:|</.test(target)) continue;
			const resolved = resolve(dirname(file), target);
			if (!existsSync(resolved)) {
				brokenLinks.push(`${relFile} -> ${target}`);
				continue;
			}
			if (anchor && !anchorsOf(resolved).has(anchor.toLowerCase())) {
				brokenAnchors.push(`${relFile} -> ${target}#${anchor}`);
			}
		}

		for (const match of stripped.matchAll(sameFileAnchorRe)) {
			const anchor = match[1];
			if (!anchorsOf(file).has(anchor.toLowerCase())) {
				brokenAnchors.push(`${relFile} -> #${anchor}`);
			}
		}
	}

	expect(brokenLinks).toEqual([]);
	expect(brokenAnchors).toEqual([]);
});

test("plugin manifests stay valid JSON with matching name and semver version and marketplace entries resolve locally", () => {
	const pluginJson = JSON.parse(readFileSync(join(mmwstackRoot, "plugin.json"), "utf8"));
	const cursorPluginJson = JSON.parse(readFileSync(join(mmwstackRoot, ".cursor-plugin/plugin.json"), "utf8"));
	const semverRe = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

	expect(typeof pluginJson.name).toBe("string");
	expect(pluginJson.name.length).toBeGreaterThan(0);
	expect(cursorPluginJson.name).toBe(pluginJson.name);
	expect(typeof pluginJson.version).toBe("string");
	expect(pluginJson.version).toMatch(semverRe);
	expect(cursorPluginJson.version).toBe(pluginJson.version);

	for (const relField of ["skills", "agents", "logo"] as const) {
		expect(typeof cursorPluginJson[relField]).toBe("string");
		expect(existsSync(resolve(mmwstackRoot, cursorPluginJson[relField]))).toBe(true);
	}

	const agentsMarketplace = JSON.parse(readFileSync(join(repoRoot, ".agents/plugins/marketplace.json"), "utf8"));
	expect(Array.isArray(agentsMarketplace.plugins)).toBe(true);
	expect(agentsMarketplace.plugins.length).toBeGreaterThan(0);
	for (const entry of agentsMarketplace.plugins) {
		expect(entry.source?.source).toBe("local");
		const dir = resolve(repoRoot, entry.source.path);
		expect(existsSync(dir) && statSync(dir).isDirectory()).toBe(true);
		const manifest = JSON.parse(readFileSync(join(dir, "plugin.json"), "utf8"));
		expect(manifest.name).toBe(entry.name);
	}

	const cursorMarketplace = JSON.parse(readFileSync(join(repoRoot, ".cursor-plugin/marketplace.json"), "utf8"));
	expect(Array.isArray(cursorMarketplace.plugins)).toBe(true);
	expect(cursorMarketplace.plugins.length).toBeGreaterThan(0);
	for (const entry of cursorMarketplace.plugins) {
		expect(typeof entry.source).toBe("string");
		const dir = resolve(repoRoot, entry.source);
		expect(existsSync(dir) && statSync(dir).isDirectory()).toBe(true);
		const manifest = JSON.parse(readFileSync(join(dir, ".cursor-plugin/plugin.json"), "utf8"));
		expect(manifest.name).toBe(entry.name);
	}
});

test("the main chat sees the coding delegates' principle triggers and leaf links directly in mmw-mode", () => {
	const mode = join(mmwstackRoot, "skills/mmw-mode");
	const skill = stripFencedBlocks(readFileSync(join(mode, "SKILL.md"), "utf8"));
	const index = readFileSync(join(mode, "references/principles-index.md"), "utf8");
	const inline = skill.split(/^## Principles$/m)[1]?.split(/^## /m)[0] ?? "";
	const triggers = (text: string) => text.match(/^- \[principle-.*$/gm) ?? [];
	expect(triggers(index).length).toBeGreaterThan(0);
	expect(triggers(inline)).toEqual(triggers(index.replaceAll("(principles/", "(references/principles/")));
});

test("the checked-in coding delegate principles index matches generation", () => {
	const result = Bun.spawnSync(["python3", "scripts/generate_principles_index.py", "--check"], { cwd: repoRoot });
	expect({ exitCode: result.exitCode, stderr: result.stderr.toString() }).toEqual({ exitCode: 0, stderr: "" });
});

test("delivery roles can finish their work without reading coordinator playbooks", () => {
	const mode = join(mmwstackRoot, "skills/mmw-mode");
	const links = (path: string) => Array.from(
		readFileSync(join(mode, path), "utf8").matchAll(/\]\(([^)#]+\.md)(?:#[^)]*)?\)/g),
		([, target]) => resolve(mode, dirname(path), target),
	);
	for (const role of ["references/pr-verifier.md", "references/autopilot-owner.md", "playbooks/opening-a-pr.md"]) {
		for (const coordinator of ["shipping", "autopilot-full"]) {
			expect(links(role)).not.toContain(join(mode, "playbooks", coordinator + ".md"));
		}
	}
	expect(links("references/autopilot-owner.md")).toContain(join(mode, "playbooks/opening-a-pr.md"));
	expect(links("playbooks/autopilot-full.md").filter(path => path.endsWith("/shipping.md"))).toHaveLength(1);
	expect(links("playbooks/shipping.md")).not.toContain(join(mode, "playbooks/autopilot-full.md"));
});

test("delivery readers do not route through retired manuals or the full check configuration", () => {
	const retired = [
		"original-requirements.md", "ticket-frontier.md", "verification-limits.md",
		"post-merge-progress.md", "wayfinder/map-format.md", "opening-a-pr/visuals.md",
		"autopilot-actions.md", "project-closeout.md", "formal-verify-contract.md",
		"verification-record.md", "owner-fallback.md",
	];
	const mode = join(mmwstackRoot, "skills/mmw-mode");
	const live = ["skills", "agents", "docs"].flatMap(dir => walkMarkdownFiles(join(mmwstackRoot, dir)));
	live.push(...walkMarkdownFiles(join(repoRoot, ".agents/skills")), join(mmwstackRoot, "README.md"),
		join(repoRoot, ".agents/checks.json"), join(repoRoot, "AGENTS.md"));
	const files = live.map(file => [file, readFileSync(file, "utf8")] as const);
	for (const name of retired) {
		expect(existsSync(join(mode, "references", name))).toBe(false);
		expect(files.filter(([, text]) => text.includes(name)).map(([file]) => file)).toEqual([]);
	}
	for (const role of ["autopilot-owner", "pr-verifier"]) {
		const prompt = readFileSync(join(mode, "references", role + ".md"), "utf8");
		expect(prompt).not.toContain("repo-checks/references/checks.md");
	}
});
