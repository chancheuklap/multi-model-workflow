import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { expect, test } from "bun:test";

const repoRoot = resolve(import.meta.dir, "../../../..");
const mmwstackRoot = join(repoRoot, "mmwstack");
const hostDispatchDir = join(mmwstackRoot, "skills/host-dispatch");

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

test("host-dispatch has 3-layer progressive skill structure and replaces monolithic reference", () => {
	const skillPath = join(hostDispatchDir, "SKILL.md");
	expect(existsSync(skillPath)).toBe(true);
	const skillText = readFileSync(skillPath, "utf8");
	expect(skillText).toMatch(/^---\r?\n[\s\S]*name:\s*host-dispatch\r?\n[\s\S]*description:\s*"?.+"?\r?\n---/);

	for (const refName of ["agy.md", "agy-lifecycle.md", "droid.md", "native.md"]) {
		const refPath = join(hostDispatchDir, "references", refName);
		expect(existsSync(refPath)).toBe(true);
		expect(readFileSync(refPath, "utf8").trim().length).toBeGreaterThan(0);
	}

	expect(skillText).toContain("references/agy.md");
	expect(skillText).toContain("references/droid.md");
	expect(skillText).toContain("references/native.md");
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/host-dispatch.md"))).toBe(false);
});

test("references/agy.md documents unified --role CLI, --help delegation, isolation rules, and cloud fallback", () => {
	const agyText = readFileSync(join(hostDispatchDir, "references/agy.md"), "utf8");
	for (const required of [
		"--role",
		"--help",
		"<<'EOF'",
		"--add-dir",
		"--resume",
		"close",
		"--all-mine",
		"--force",
		"--model",
		"swarm",
		"--agent",
		"invoke_subagent",
		"agents/",
		"agy-lifecycle.md",
	]) {
		expect(agyText).toContain(required);
	}
	expect(agyText).not.toContain("worker.md");
	expect(agyText).not.toContain("`research`");
});

test("all relative markdown links resolve and zero retired skill/playbook references remain", () => {
	const mdFiles = [
		join(repoRoot, "AGENTS.md"),
		join(mmwstackRoot, "README.md"),
		...walkMarkdownFiles(join(mmwstackRoot, "docs")),
		...walkMarkdownFiles(join(mmwstackRoot, "skills")),
	];

	const linkRe = /(?<!!)\[[^\]]+\]\(([^)#\s]+?\.md)(?:#[^)]*)?\)/g;
	const retiredPatterns = [
		/references\/host-dispatch\.md/,
		/\bfigure-it-out\b/,
		/\bautonomous-run\b/,
		/\bwatch-pr\b/,
		/playbooks\/code-review\.md/,
		/\bruntime-forensics\b/,
		/\btrace-forensics\b/,
		/control-cli\/SKILL\.md/,
		/control-ui\/SKILL\.md/,
		/\banchor-every-reference\b/,
		/\bwrite-for-where-it-is-read\b/,
		/\beverything-at-hand\b/,
		/\bnever-block-on-the-human\b/,
		/\bencode-lessons-in-structure\b/,
		/\bmake-operations-idempotent\b/,
		/\bfresh-eyes-beat-self-review\b/,
		/\bunslop\b/,
		/\blens-(?:viability-triz|cost-ops|ergonomics-debt)\.md\b/,
		/\btriz-catalyst\.md\b/,
		/\bcomprehension-test\.md\b/,
		/\bAnchored Hypothesis\b/,
		/\bIdeal Final Result\b/,
		/\bThe Zero-Decision Rule\b/,
		/\bTest Infrastructure Neglect\b/,
		/(?:^|[\s`"'(])\/(?:how|why)(?:[\s`"',.)]|$)/m,
	];

	const brokenLinks: string[] = [];
	const retiredHits: string[] = [];

	for (const file of mdFiles) {
		const rawText = readFileSync(file, "utf8");
		const stripped = rawText.replace(/```[\s\S]*?```/g, "");
		for (const pattern of retiredPatterns) {
			if (pattern.test(rawText)) {
				retiredHits.push(`${file.replace(`${repoRoot}/`, "")}: matched ${pattern}`);
			}
		}
		for (const match of stripped.matchAll(linkRe)) {
			const target = match[1];
			if (/^https?:\/\/|^mailto:|</.test(target)) continue;
			const resolved = resolve(dirname(file), target);
			if (!existsSync(resolved)) {
				brokenLinks.push(`${file.replace(`${repoRoot}/`, "")} -> ${target}`);
			}
		}
	}

	expect(brokenLinks).toEqual([]);
	expect(retiredHits).toEqual([]);
	expect(existsSync(join(mmwstackRoot, "skills/figure-it-out"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/autonomous-run.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/runtime-forensics.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/trace-forensics.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/forensics.md"))).toBe(true);
	expect(existsSync(join(mmwstackRoot, "skills/control-cli"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/control-ui"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/verify-this/references/control-cli.md"))).toBe(true);
	expect(existsSync(join(mmwstackRoot, "skills/verify-this/references/control-ui.md"))).toBe(true);
	expect(existsSync(join(mmwstackRoot, "skills/grilling/references"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/architect/references/triz-catalyst.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/ambiguity-scan/references/comprehension-test.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/ambiguity-scan/references/codebase-fact-check.md"))).toBe(true);
});

test("mmw-mode, playbooks, and delegating skills route directly to host-dispatch", () => {
	const callers = [
		"AGENTS.md",
		"mmwstack/skills/mmw-mode/SKILL.md",
		"mmwstack/skills/advisor/SKILL.md",
		"mmwstack/skills/no-comments/SKILL.md",
		"mmwstack/skills/research/SKILL.md",
		"mmwstack/skills/ambiguity-scan/SKILL.md",
		"mmwstack/skills/recall/SKILL.md",
		"mmwstack/skills/arena/SKILL.md",
		"mmwstack/skills/grilling/SKILL.md",
		"mmwstack/skills/code-review/SKILL.md",
		"mmwstack/skills/maintain-verification-skill/SKILL.md",
		"mmwstack/skills/mmw-mode/playbooks/refactoring.md",
		"mmwstack/skills/mmw-mode/playbooks/perf-issue.md",
		"mmwstack/skills/mmw-mode/playbooks/visual-parity.md",
		"mmwstack/skills/mmw-mode/playbooks/feature.md",
		"mmwstack/skills/mmw-mode/playbooks/pause-safely.md",
		"mmwstack/skills/mmw-mode/playbooks/hillclimb.md",
		"mmwstack/skills/mmw-mode/playbooks/autopilot-full.md",
		"mmwstack/skills/mmw-mode/playbooks/prototype.md",
		"mmwstack/skills/mmw-mode/playbooks/bug-fix.md",
	];

	for (const relPath of callers) {
		const text = readFileSync(join(repoRoot, relPath), "utf8");
		expect(text).toContain("host-dispatch/SKILL.md");
	}
});

test("host-dispatch and setup docs omit AGY 4x billing claims and custom-agent prohibitions", () => {
	const agyDocFiles = [
		"mmwstack/skills/host-dispatch/references/agy.md",
		"mmwstack/skills/host-dispatch/references/agy-lifecycle.md",
		"mmwstack/docs/guide/01-setup.md",
		"mmwstack/skills/setup-mmwstack/SKILL.md",
		"mmwstack/skills/mmw-help/SKILL.md",
		"mmwstack/README.md",
	];
	for (const relPath of agyDocFiles) {
		const text = readFileSync(join(repoRoot, relPath), "utf8");
		expect(text).not.toMatch(/\b4(?:\.00)?x\b/i);
		expect(text).not.toContain("1.00x");
		expect(text).not.toContain(".agents/agents/");
		expect(text).not.toContain("~/.gemini/config/agents/");
		expect(text).not.toContain("define_subagent");
		expect(text).not.toMatch(/plugin\s+`?agents\/`?|AGY plugin exposing `mmwstack\/agents\/`/i);
	}

	const setupFiles = [
		"mmwstack/docs/guide/01-setup.md",
		"mmwstack/skills/setup-mmwstack/SKILL.md",
		"mmwstack/skills/mmw-help/SKILL.md",
		"mmwstack/README.md",
	];
	for (const relPath of setupFiles) {
		const text = readFileSync(join(repoRoot, relPath), "utf8");
		expect(text).toContain("scripts/agy-delegate --role");
	}

	expect(existsSync(join(mmwstackRoot, "agents/mmw-agent.md"))).toBe(false);
	for (const roleFile of ["advisor.md", "comment-sicko.md"]) {
		expect(existsSync(join(mmwstackRoot, "agents", roleFile))).toBe(true);
	}
});

test("ticket-bound briefs stay lean routing envelopes and AGY coder model upgrades keep --role coder", () => {
	const hostDispatchText = readFileSync(join(hostDispatchDir, "SKILL.md"), "utf8");
	expect(hostDispatchText).toContain("## Brief rules");
	expect(hostDispatchText).toContain("Ticket-bound brief");
	expect(hostDispatchText).toContain("Ticketless brief");
	expect(hostDispatchText).toContain("omit the author's persuasive narrative");
	expect(hostDispatchText).toContain("is `not run`, never zero findings");

	const skillText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/SKILL.md"), "utf8");
	expect(skillText).not.toContain("## Subagents");
	expect(skillText).not.toContain('When delegating that work, put "Invoke `write-tests`" and the expected behavior in the writer\'s brief.');

	const autopilotText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/autopilot-full.md"), "utf8");
	expect(autopilotText).toContain("routing envelope");
	expect(autopilotText).not.toContain("When the ticket calls for writing or changing tests, include the expected behavior and `Invoke write-tests before writing or changing tests.`");

	const shippingText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/shipping.md"), "utf8");
	expect(shippingText).toContain("dedicated execution ticket");
	expect(shippingText).toContain("watch-merge.mjs");
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/code-review.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/scripts/watch-pr"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/scripts/bootstrap.ts"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/scripts/watch-merge.mjs"))).toBe(true);

	const agyText = readFileSync(join(hostDispatchDir, "references/agy.md"), "utf8");
	expect(agyText).not.toContain("agents/mmw-agent.md");
	expect(agyText).toContain("keep `--role coder`");
	expect(agyText).toContain("scripts/agy-delegate --help");
});

test("two-tier shared architecture: worker.md, show-me-your-work, and standalone babysit.md are retired", () => {
	const indexPath = join(mmwstackRoot, "skills/mmw-mode/references/principles-index.md");
	expect(existsSync(indexPath)).toBe(true);
	const indexText = readFileSync(indexPath, "utf8");
	const leafLinks = [...indexText.matchAll(/\[principle-[^\]]+\]\((principles\/[^)]+\.md)\)/g)];
	expect(leafLinks.length).toBeGreaterThan(0);
	for (const match of leafLinks) {
		expect(existsSync(resolve(dirname(indexPath), match[1]))).toBe(true);
	}
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/write-for-where-it-is-read.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/everything-at-hand.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/never-block-on-the-human.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/encode-lessons-in-structure.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/make-operations-idempotent.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/fresh-eyes-beat-self-review.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/unslop"))).toBe(false);

	const skillText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/SKILL.md"), "utf8");
	expect(skillText).toContain("## Principles");
	expect(skillText).toContain("references/principles-index.md");
	expect(skillText).toContain("playbooks/opening-a-pr.md#babysit");
	expect(skillText).not.toContain("worker.md");
	expect(skillText).not.toContain("show-me-your-work");

	const autopilotText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/autopilot-full.md"), "utf8");
	expect(autopilotText).toContain("autopilot-owner.md");
	expect(autopilotText).toContain("principles-index.md");
	expect(autopilotText).toContain("supplied by `host-dispatch`");
	expect(autopilotText).not.toContain("show-me-your-work");

	const agyText = readFileSync(join(hostDispatchDir, "references/agy.md"), "utf8");
	expect(agyText).toContain("automatic role-prompt and routing-envelope injection");
	expect(agyText).toContain("--issue");
	expect(agyText).toContain("--base");
	expect(agyText).toContain("--pr");
	expect(agyText).toContain("autopilot-owner.md");
	expect(agyText).toContain("principles-index.md");

	for (const nonAgy of ["droid.md", "native.md"]) {
		const nonAgyText = readFileSync(join(hostDispatchDir, "references", nonAgy), "utf8");
		expect(nonAgyText).toContain("autopilot-owner.md");
		expect(nonAgyText).toContain("principles-index.md");
	}

	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/worker.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/show-me-your-work"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/babysit.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/autopilot-stack.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/improve-codebase-architecture/html-report.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/wayfinder/map-format.md"))).toBe(true);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/multi-phase-plan/template.md"))).toBe(true);

	const prText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/opening-a-pr.md"), "utf8");
	expect(prText).toContain("### Opening a PR");
	expect(prText).toContain("### Babysit");
	expect(prText).toContain("no-comments/SKILL.md");
	expect(prText).not.toContain("checks.md");
	expect(prText).not.toContain("technical-writing/SKILL.md");
	expect(prText).not.toContain("unslop/SKILL.md");

	const ownerText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/references/autopilot-owner.md"), "utf8");
	expect(ownerText).toContain("Never merge PRs, and never edit or close GitHub issues");
	expect(ownerText).toContain("principles/fix-root-causes.md");
	expect(ownerText).not.toContain("SKILL.md#subagents");
	expect(ownerText).not.toContain("show-me-your-work");

	const noCommentsText = readFileSync(join(mmwstackRoot, "skills/no-comments/SKILL.md"), "utf8");
	expect(noCommentsText).toContain("host-dispatch/SKILL.md");
	expect(noCommentsText).toContain("`comment-sicko` role");
	expect(noCommentsText).not.toContain("SKILL.md#subagents");

	const hostDispatchText = readFileSync(join(hostDispatchDir, "SKILL.md"), "utf8");
	expect(hostDispatchText).not.toContain("worker.md");

	const allDocs = [
		join(repoRoot, "AGENTS.md"),
		join(mmwstackRoot, "README.md"),
		...walkMarkdownFiles(join(mmwstackRoot, "docs")),
		...walkMarkdownFiles(join(mmwstackRoot, "skills")),
	];
	for (const file of allDocs) {
		const text = readFileSync(file, "utf8");
		expect(text).not.toContain("SKILL.md#subagents");
	}

	const noWrapperFiles = [
		join(repoRoot, "AGENTS.md"),
		join(mmwstackRoot, "README.md"),
		join(mmwstackRoot, "skills/setup-mmwstack/SKILL.md"),
		...walkMarkdownFiles(hostDispatchDir),
		...walkMarkdownFiles(join(mmwstackRoot, "skills/mmw-mode")),
	];
	for (const file of noWrapperFiles) {
		const text = readFileSync(file, "utf8");
		expect(text).not.toContain("mmw-agent");
		expect(text).not.toContain("worker.md");
		expect(text).not.toContain("show-me-your-work");
		expect(text).not.toContain("autopilot-stack");
		expect(text).not.toContain("html-report");
		expect(text).not.toContain("watch-pr");
		expect(text).not.toContain("playbooks/code-review.md");
	}
});

test("skill authoring and optimization consolidate into writing-for-agents with frontier audit checklist", () => {
	expect(existsSync(join(mmwstackRoot, "skills/automate-me"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/create-skill"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/authoring-a-skill.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/writing-for-agents/references/skill-mechanics.md"))).toBe(false);
	expect(existsSync(join(mmwstackRoot, "skills/writing-for-agents/references/frontier-audit-checklist.md"))).toBe(true);

	const wfaText = readFileSync(join(mmwstackRoot, "skills/writing-for-agents/SKILL.md"), "utf8");
	expect(wfaText).toContain("## Context pointers");
	expect(wfaText).toContain("## Steps and completion criteria");
	expect(wfaText).toContain("## When to split");
	expect(wfaText).toContain("## Pruning");
	expect(wfaText).toContain("## Unhobbling and boundaries");
	expect(wfaText).toContain("## When rules collide");
	expect(wfaText).toContain("## Skill mechanics");
	expect(wfaText).toContain("references/frontier-audit-checklist.md");
	expect(wfaText).not.toContain("_relentless_");
	expect(wfaText).not.toContain("Don't think of an elephant");
	expect(wfaText).not.toContain("FRESH AGENT");

	const checklistText = readFileSync(
		join(mmwstackRoot, "skills/writing-for-agents/references/frontier-audit-checklist.md"),
		"utf8",
	);
	expect(checklistText).toContain("## Kill list");
	expect(checklistText).toContain("## Context switches");
	expect(checklistText).toContain("## Empirical validation");

	const evolutionText = readFileSync(join(mmwstackRoot, "skills/correct/references/skill-evolution.md"), "utf8");
	expect(evolutionText).toContain("writing-for-agents/SKILL.md#when-rules-collide");
	expect(evolutionText).toContain("writing-for-agents/SKILL.md#skill-mechanics");

	const checkedFiles = [
		join(repoRoot, "AGENTS.md"),
		join(mmwstackRoot, "README.md"),
		...walkMarkdownFiles(join(mmwstackRoot, "docs")),
		...walkMarkdownFiles(join(mmwstackRoot, "skills")),
	];
	for (const file of checkedFiles) {
		const text = readFileSync(file, "utf8");
		expect(text).not.toContain("automate-me");
		expect(text).not.toContain("create-skill");
		expect(text).not.toContain("authoring-a-skill");
		expect(text).not.toContain("skill-mechanics.md");
	}
});

test("self-explanatory principle consolidates clarity rules and writing-for-agents prioritizes domain leading words", () => {
	expect(existsSync(join(mmwstackRoot, "skills/mmw-mode/references/principles/anchor-every-reference.md"))).toBe(false);
	const selfExpPath = join(mmwstackRoot, "skills/mmw-mode/references/principles/self-explanatory.md");
	expect(existsSync(selfExpPath)).toBe(true);
	const selfExpText = readFileSync(selfExpPath, "utf8");
	expect(selfExpText).toContain("exophoric references");
	expect(selfExpText).toContain("unanchored anaphora");
	expect(selfExpText).toContain("abstract nominalizations");

	const indexText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/references/principles-index.md"), "utf8");
	expect(indexText).toContain("principles/self-explanatory.md");

	const mmwModeText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/SKILL.md"), "utf8");
	expect(mmwModeText).not.toContain("## Writing the reply");
	expect(mmwModeText).not.toContain("(no em dashes or connector colons)");
	expect(mmwModeText).toContain("Never hand the operator a check you could run.");
	expect(mmwModeText).toContain("While a required decision waits, finish independent work that does not depend on it.");

	const correctText = readFileSync(join(mmwstackRoot, "skills/correct/SKILL.md"), "utf8");
	expect(correctText).toContain("If the fix is structural, only use the structural fix; the instruction is the symptom.");

	const wfaText = readFileSync(join(mmwstackRoot, "skills/writing-for-agents/SKILL.md"), "utf8");
	expect(wfaText).toContain("references/principles/self-explanatory.md");
	expect(wfaText).toContain("../reframe/SKILL.md");
	expect(wfaText).toContain("Established disciplinary and domain terms");

	const glossaryText = readFileSync(join(mmwstackRoot, "docs/glossary/skill-authoring/GLOSSARY.md"), "utf8");
	expect(glossaryText).toContain("**Leading word**:");
	expect(glossaryText).toContain("**Self-explanatory output**:");
});

test("ephemeral draft and scratch paths unify under /tmp/mmw/<kind>/ and retire legacy stores", () => {
	const expectedPaths: Array<[string, string]> = [
		["skills/to-spec/SKILL.md", "/tmp/mmw/spec/<repo>-<slug>.md"],
		["skills/mmw-mode/playbooks/multi-phase-plan.md", "/tmp/mmw/plan/<repo>-<slug>.md"],
		["skills/mmw-mode/references/multi-phase-plan/template.md", "/tmp/mmw/plan/<repo>-<slug>.md"],
		["skills/to-tickets/SKILL.md", "/tmp/mmw/tickets/<repo>-<slug>"],
		["skills/research/SKILL.md", "/tmp/mmw/research/<repo>-<slug>/"],
		["skills/big-pics-little-words/SKILL.md", "/tmp/mmw/html/<slug>.html"],
		["skills/mmw-mode/playbooks/pause-safely.md", "/tmp/mmw/resume/<slug>.md"],
		["skills/verify-this/SKILL.md", "/tmp/mmw/verify/<claim-slug>/"],
		["skills/arena/SKILL.md", "/tmp/mmw/arena/<slug>/candidate-<n>/"],
	];
	for (const [relPath, expected] of expectedPaths) {
		const text = readFileSync(join(mmwstackRoot, relPath), "utf8");
		expect(text).toContain(expected);
	}

	const allMarkdown = [
		...walkMarkdownFiles(join(mmwstackRoot, "docs")),
		...walkMarkdownFiles(join(mmwstackRoot, "skills")),
	];
	for (const file of allMarkdown) {
		const text = readFileSync(file, "utf8");
		expect(text).not.toContain("shared artifact store");
		expect(text).not.toContain("Shared artifact store");
		expect(text).not.toContain("${TMPDIR:-/tmp}");
		expect(text).not.toContain(".scratch/<topic>");
		expect(text).not.toContain("/tmp/verify-this/");
		expect(text).not.toContain("/tmp/arena-");
		expect(text).not.toContain("/tmp/<slug>-resume.md");
	}
});

test("teach combines visual Socratic book workflow with archived codebase-explainer reference", () => {
	const teachDir = join(mmwstackRoot, "skills/teach");
	const skillText = readFileSync(join(teachDir, "SKILL.md"), "utf8");
	expect(skillText).not.toContain("disable-model-invocation: true");
	expect(skillText).toContain("references/codebase-explainer.md");
	expect(skillText).toContain("references/socratic-dialogue.md");
	expect(skillText).toContain("references/socratic-book-guide.md");
	expect(skillText).toContain("references/MISSION-FORMAT.md");
	expect(skillText).toContain("references/LEARNING-RECORD-FORMAT.md");
	expect(skillText).toContain("references/RESOURCES-FORMAT.md");

	for (const refName of [
		"codebase-explainer.md",
		"socratic-dialogue.md",
		"socratic-book-guide.md",
		"MISSION-FORMAT.md",
		"LEARNING-RECORD-FORMAT.md",
		"RESOURCES-FORMAT.md",
	]) {
		const refPath = join(teachDir, "references", refName);
		expect(existsSync(refPath)).toBe(true);
		expect(readFileSync(refPath, "utf8").trim().length).toBeGreaterThan(0);
	}

	const guideText = readFileSync(join(teachDir, "references/socratic-book-guide.md"), "utf8");
	expect(guideText).toContain("window.__pfState");
	expect(guideText).toContain("assets/lessons/");
});

test("no-prose skill and Eval playbook controls port pstack 0.15.51 without retired references", () => {
	const noProsePath = join(mmwstackRoot, "skills/no-prose/SKILL.md");
	expect(existsSync(noProsePath)).toBe(true);
	const noProseText = readFileSync(noProsePath, "utf8");
	expect(noProseText).toMatch(/^---\r?\n[\s\S]*name:\s*no-prose\r?\n[\s\S]*description:\s*"?.+"?\r?\n---/);
	expect(noProseText).not.toContain("disable-model-invocation");
	expect(noProseText).not.toContain("encode-lessons-in-structure");
	expect(noProseText).not.toContain("poteto-mode");
	expect(noProseText).toContain("../correct/SKILL.md#core-rule");
	expect(noProseText).toContain("../mmw-mode/playbooks/eval.md");

	const evalText = readFileSync(join(mmwstackRoot, "skills/mmw-mode/playbooks/eval.md"), "utf8");
	for (const required of [
		"Frame and preregister",
		"negative-control",
		"leave-one-out",
		"verbosity bias",
		"k >= 2",
		"intention-to-treat",
		"blinded baseline-vs-variant pairs",
		"promote, trim, or reject",
		"host-dispatch/SKILL.md",
		"explain-the-number.md",
	]) {
		expect(evalText).toContain(required);
	}
	expect(evalText).not.toContain("agent-transcripts/");
	expect(evalText).not.toContain("claude-opus-5-5-medium-fast");

	const helpText = readFileSync(join(mmwstackRoot, "skills/mmw-help/SKILL.md"), "utf8");
	expect(helpText).toContain("../no-prose/SKILL.md");
	const recipesText = readFileSync(join(mmwstackRoot, "skills/mmw-help/references/recipes.md"), "utf8");
	expect(recipesText).toContain("/no-prose");
	const guideText = readFileSync(join(mmwstackRoot, "docs/guide/09-make-it-yours.md"), "utf8");
	expect(guideText).toContain("../../skills/no-prose/SKILL.md");
	const readmeText = readFileSync(join(mmwstackRoot, "README.md"), "utf8");
	expect(readmeText).toContain("./skills/no-prose/SKILL.md");

	const pluginJson = JSON.parse(readFileSync(join(mmwstackRoot, "plugin.json"), "utf8"));
	const cursorPluginJson = JSON.parse(readFileSync(join(mmwstackRoot, ".cursor-plugin/plugin.json"), "utf8"));
	expect(pluginJson.version).toBe("0.15.51");
	expect(cursorPluginJson.version).toBe("0.15.51");
});
