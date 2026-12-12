import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterAll, expect, test } from "bun:test";

const script = join(import.meta.dir, "watch-merge.mjs");
const root = mkdtempSync(join(tmpdir(), "watch-merge-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function makeFakeGh(name, body) {
	const binDir = join(root, name);
	const ghPath = join(binDir, "gh");
	spawnSync("mkdir", ["-p", binDir]);
	writeFileSync(ghPath, `#!/usr/bin/env node\n${body}\n`);
	chmodSync(ghPath, 0o755);
	return binDir;
}

function runWatch(binDir, args) {
	return spawnSync("node", [script, ...args], {
		encoding: "utf8",
		env: { ...process.env, PATH: `${binDir}:${process.env.PATH}` },
	});
}

test("exits 0 with NO_WORKFLOWS when repository has no active workflows", () => {
	const bin = makeFakeGh(
		"no-wf",
		`
		const args = process.argv.slice(2);
		if (args[0] === "api") {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "disabled_manually" }] }));
			process.exit(0);
		}
		process.exit(99);
		`,
	);
	const res = runWatch(bin, ["org/repo", "abc1234", "--grace-seconds", "0", "--interval", "0"]);
	expect(res.status).toBe(0);
	expect(res.stdout).toContain("NO_WORKFLOWS org/repo abc1234");
});

test("waits grace window once when first run list is empty, then tracks all concurrent runs to PASS", () => {
	const stateFile = join(root, "grace-count.txt");
	writeFileSync(stateFile, "0");
	const bin = makeFakeGh(
		"grace-multi",
		`
		const fs = require("node:fs");
		const args = process.argv.slice(2);
		if (args[0] === "api") {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (args[0] === "run" && args[1] === "list") {
			const n = Number(fs.readFileSync(${JSON.stringify(stateFile)}, "utf8")) + 1;
			fs.writeFileSync(${JSON.stringify(stateFile)}, String(n));
			if (n === 1) {
				process.stdout.write("[]");
			} else if (n === 2) {
				process.stdout.write(JSON.stringify([
					{ databaseId: 101, name: "capybara-cd", status: "in_progress", conclusion: "", url: "https://example.test/101" },
					{ databaseId: 102, name: "close-fixed-issues", status: "completed", conclusion: "skipped", url: "https://example.test/102" }
				]));
			} else {
				process.stdout.write(JSON.stringify([
					{ databaseId: 101, name: "capybara-cd", status: "completed", conclusion: "success", url: "https://example.test/101" },
					{ databaseId: 102, name: "close-fixed-issues", status: "completed", conclusion: "skipped", url: "https://example.test/102" },
					{ databaseId: 103, name: "desktop-release", status: "completed", conclusion: "neutral", url: "https://example.test/103" }
				]));
			}
			process.exit(0);
		}
		process.exit(99);
		`,
	);
	const res = runWatch(bin, ["org/repo", "def5678", "--grace-seconds", "0.05", "--interval", "0.02"]);
	expect(res.status).toBe(0);
	expect(res.stdout).toContain("PASS org/repo def5678 (3 runs)");
	expect(res.stdout).toContain("capybara-cd [success]");
	expect(res.stdout).toContain("desktop-release [neutral]");
	expect(Number(readFileSync(stateFile, "utf8"))).toBe(3);
});

test("exits 1 and prints --log-failed when any run concludes with action_required or failure", () => {
	const bin = makeFakeGh(
		"fail-run",
		`
		const args = process.argv.slice(2);
		if (args[0] === "api") {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (args[0] === "run" && args[1] === "list") {
			process.stdout.write(JSON.stringify([
				{ databaseId: 201, name: "capybara-cd", status: "completed", conclusion: "action_required", url: "https://example.test/201" },
				{ databaseId: 202, name: "desktop-release", status: "in_progress", conclusion: "", url: "https://example.test/202" }
			]));
			process.exit(0);
		}
		if (args[0] === "run" && args[1] === "view" && args[2] === "201" && args.includes("--log-failed")) {
			process.stdout.write("ERR: deployment approval missing");
			process.exit(0);
		}
		process.exit(99);
		`,
	);
	const res = runWatch(bin, ["org/repo", "bad9999", "--grace-seconds", "0", "--interval", "0"]);
	expect(res.status).toBe(1);
	expect(res.stdout).toContain("FAIL org/repo bad9999 (1 failed, 1 pending)");
	expect(res.stdout).toContain("ERR: deployment approval missing");
});

test("exits 0 with NO_RUNS when active workflows exist but commit triggers none", () => {
	const bin = makeFakeGh(
		"no-runs",
		`
		const args = process.argv.slice(2);
		if (args[0] === "api") {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (args[0] === "run" && args[1] === "list") {
			process.stdout.write("[]");
			process.exit(0);
		}
		process.exit(99);
		`,
	);
	const res = runWatch(bin, ["org/repo", "0001111", "--grace-seconds", "0.02", "--interval", "0"]);
	expect(res.status).toBe(0);
	expect(res.stdout).toContain("NO_RUNS org/repo 0001111");
});
