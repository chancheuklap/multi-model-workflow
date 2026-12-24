import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterAll, expect, test } from "bun:test";

const script = join(import.meta.dir, "watch-merge.mjs");
const root = mkdtempSync(join(tmpdir(), "watch-merge-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function makeFakeGh(name: string, body: string) {
	const binDir = join(root, name);
	const ghPath = join(binDir, "gh");
	mkdirSync(binDir, { recursive: true });
	const helpers = `
const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const failUnexpected = (args) => {
	process.stderr.write("unexpected gh args: " + JSON.stringify(args) + "\\n");
	process.exit(99);
};
const expectApi = (args, repo) => eq(args, ["api", \`repos/\${repo}/actions/workflows\`]);
const expectRunList = (args, repo, sha) => eq(args, [
	"run", "list", "--repo", repo, "--commit", sha, "--limit", "50", "--json", "databaseId,name,status,conclusion,url",
]);
const expectRunViewLog = (args, repo, runId) => eq(args, [
	"run", "view", String(runId), "--repo", repo, "--log-failed",
]);
`;
	writeFileSync(ghPath, `#!/usr/bin/env node\n${helpers}\n${body}\n`);
	chmodSync(ghPath, 0o755);
	return binDir;
}

function runWatch(binDir: string, args: string[]) {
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
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "disabled_manually" }] }));
			process.exit(0);
		}
		failUnexpected(args);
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
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "def5678")) {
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
		failUnexpected(args);
		`,
	);
	const res = runWatch(bin, ["org/repo", "def5678", "--grace-seconds", "0.05", "--interval", "0.02"]);
	expect(res.status).toBe(0);
	expect(res.stdout).toContain("PASS org/repo def5678 (3 runs)");
	expect(res.stdout).toContain("capybara-cd [success]");
	expect(res.stdout).toContain("desktop-release [neutral]");
	expect(Number(readFileSync(stateFile, "utf8"))).toBe(3);
});

test("checks for late registrations after the grace window even when the first run is already complete", () => {
	const firstList = join(root, "first-list.txt");
	const bin = makeFakeGh(
		"late-run",
		`
		const fs = require("node:fs");
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "late123")) {
			const runs = [
				{ databaseId: 701, name: "build", status: "completed", conclusion: "success", url: "https://example.test/701" }
			];
			const marker = ${JSON.stringify(firstList)};
			if (!fs.existsSync(marker)) {
				fs.writeFileSync(marker, String(Date.now()));
			} else if (Date.now() - Number(fs.readFileSync(marker, "utf8")) >= 250) {
				runs.push({ databaseId: 702, name: "release", status: "completed", conclusion: "failure", url: "https://example.test/702" });
			}
			process.stdout.write(JSON.stringify(runs));
			process.exit(0);
		}
		if (expectRunViewLog(args, "org/repo", 702)) {
			process.stdout.write("release failed");
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const res = runWatch(bin, ["org/repo", "late123", "--grace-seconds", "0.25", "--interval", "0", "--timeout", "3"]);
	expect(res.status).toBe(1);
	expect(res.stdout).toContain("build [success]");
	expect(res.stdout).toContain("release [failure]");
	expect(res.stdout).toContain("release failed");
});

test("reports every terminal outcome when a failure precedes an incomplete run listing", () => {
	const stateFile = join(root, "failure-count.txt");
	writeFileSync(stateFile, "0");
	const bin = makeFakeGh(
		"fail-run",
		`
		const fs = require("node:fs");
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "bad9999")) {
			const count = Number(fs.readFileSync(${JSON.stringify(stateFile)}, "utf8"));
			fs.writeFileSync(${JSON.stringify(stateFile)}, String(count + 1));
			if (count === 0) {
				process.stdout.write(JSON.stringify([
					{ databaseId: 201, name: "capybara-cd", status: "completed", conclusion: "action_required", url: "https://example.test/201" },
					{ databaseId: 202, name: "desktop-release", status: "in_progress", conclusion: "", url: "https://example.test/202" }
				]));
			} else if (count === 1) {
				process.stdout.write("[]");
			} else {
				process.stdout.write(JSON.stringify([
					{ databaseId: 202, name: "desktop-release", status: "completed", conclusion: "success", url: "https://example.test/202" }
				]));
			}
			process.exit(0);
		}
		if (expectRunViewLog(args, "org/repo", 201)) {
			process.stdout.write("ERR: deployment approval missing");
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const res = runWatch(bin, ["org/repo", "bad9999", "--grace-seconds", "0", "--interval", "0", "--timeout", "1"]);
	expect(res.status).toBe(1);
	expect(res.stdout).toContain("FAIL org/repo bad9999 (1 failed, 0 pending)");
	expect(res.stdout).toContain("capybara-cd [action_required]");
	expect(res.stdout).toContain("desktop-release [success]");
	expect(res.stdout).toContain("ERR: deployment approval missing");
});

test("truncates long --log-failed output to last 120 lines and prints placeholder when empty", () => {
	const longBin = makeFakeGh(
		"fail-long-log",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "long111")) {
			process.stdout.write(JSON.stringify([
				{ databaseId: 301, name: "deploy", status: "completed", conclusion: "failure", url: "https://example.test/301" }
			]));
			process.exit(0);
		}
		if (expectRunViewLog(args, "org/repo", 301)) {
			const lines = Array.from({ length: 140 }, (_, i) => "line-" + (i + 1));
			process.stdout.write(lines.join("\\n"));
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const longRes = runWatch(longBin, ["org/repo", "long111", "--grace-seconds", "0", "--interval", "0"]);
	expect(longRes.status).toBe(1);
	expect(longRes.stdout).toContain("...(truncated to last 120 lines)");
	expect(longRes.stdout).not.toContain("line-1\n");
	expect(longRes.stdout).toContain("line-21\n");
	expect(longRes.stdout).toContain("line-140");

	const emptyBin = makeFakeGh(
		"fail-empty-log",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "empty222")) {
			process.stdout.write(JSON.stringify([
				{ databaseId: 302, name: "deploy", status: "completed", conclusion: "failure", url: "https://example.test/302" }
			]));
			process.exit(0);
		}
		if (expectRunViewLog(args, "org/repo", 302)) {
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const emptyRes = runWatch(emptyBin, ["org/repo", "empty222", "--grace-seconds", "0", "--interval", "0"]);
	expect(emptyRes.status).toBe(1);
	expect(emptyRes.stdout).toContain("(no failed log output)");
});

test("flushes diagnostics from every failed run when piped output is large", () => {
	const bin = makeFakeGh(
		"fail-piped-output",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "pipe123")) {
			process.stdout.write(JSON.stringify([
				{ databaseId: 801, name: "build", status: "completed", conclusion: "failure", url: "https://example.test/801" },
				{ databaseId: 802, name: "release", status: "completed", conclusion: "failure", url: "https://example.test/802" }
			]));
			process.exit(0);
		}
		if (expectRunViewLog(args, "org/repo", 801) || expectRunViewLog(args, "org/repo", 802)) {
			const fs = require("node:fs");
			fs.writeFileSync(1, "x".repeat(150000) + "\\nfinished failed log " + args[2]);
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const res = spawnSync(
		"bash",
		["-o", "pipefail", "-c", '"$@" | (sleep 1; cat)', "watch-merge", "node", script, "org/repo", "pipe123", "--grace-seconds", "0"],
		{ encoding: "utf8", env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } },
	);
	expect(res.status).toBe(1);
	expect(res.stdout).toContain("finished failed log 801");
	expect(res.stdout).toContain("finished failed log 802");
});

test("exits 0 with NO_RUNS when active workflows exist but commit triggers none", () => {
	const bin = makeFakeGh(
		"no-runs",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "0001111")) {
			process.stdout.write("[]");
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const res = runWatch(bin, ["org/repo", "0001111", "--grace-seconds", "0.02", "--interval", "0"]);
	expect(res.status).toBe(0);
	expect(res.stdout).toContain("NO_RUNS org/repo 0001111");
});

test("exits 2 with TIMEOUT when runs remain pending past --timeout", () => {
	const bin = makeFakeGh(
		"timeout-run",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "slow123")) {
			process.stdout.write(JSON.stringify([
				{ databaseId: 401, name: "build", status: "in_progress", conclusion: "", url: "https://example.test/401" }
			]));
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const res = runWatch(bin, ["org/repo", "slow123", "--grace-seconds", "0", "--interval", "0.02", "--timeout", "0.05"]);
	expect(res.status).toBe(2);
	expect(res.stdout).toContain("TIMEOUT org/repo slow123 (1 pending)");
	expect(res.stdout).toContain("build [in_progress] https://example.test/401");
});

test("recovers from two transient poll failures before succeeding with PASS", () => {
	const stateFile = join(root, "transient-count.txt");
	writeFileSync(stateFile, "0");
	const bin = makeFakeGh(
		"transient-recover",
		`
		const fs = require("node:fs");
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "flaky77")) {
			const n = Number(fs.readFileSync(${JSON.stringify(stateFile)}, "utf8")) + 1;
			fs.writeFileSync(${JSON.stringify(stateFile)}, String(n));
			if (n === 1) {
				process.stdout.write(JSON.stringify([
					{ databaseId: 501, name: "ci", status: "in_progress", conclusion: "", url: "https://example.test/501" }
				]));
				process.exit(0);
			}
			if (n === 2 || n === 3) {
				process.stderr.write("HTTP 502 Bad Gateway\\n");
				process.exit(1);
			}
			process.stdout.write(JSON.stringify([
				{ databaseId: 501, name: "ci", status: "completed", conclusion: "success", url: "https://example.test/501" }
			]));
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const res = runWatch(bin, ["org/repo", "flaky77", "--grace-seconds", "0", "--interval", "0"]);
	expect(res.status).toBe(0);
	expect(res.stdout).toContain("PASS org/repo flaky77 (1 runs)");
	expect(Number(readFileSync(stateFile, "utf8"))).toBe(4);
});

test("exits 3 on gh api failure, non-array run list JSON, 3 consecutive poll failures, and invalid CLI args", () => {
	const apiFailBin = makeFakeGh(
		"api-fail",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stderr.write("gh: authentication required\\n");
			process.exit(1);
		}
		failUnexpected(args);
		`,
	);
	const apiFail = runWatch(apiFailBin, ["org/repo", "err0001", "--grace-seconds", "0", "--interval", "0"]);
	expect(apiFail.status).toBe(3);
	expect(apiFail.stderr).toContain("ERROR org/repo err0001");
	expect(apiFail.stderr).toContain("gh api workflows failed");

	const nonArrayBin = makeFakeGh(
		"non-array",
		`
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "err0002")) {
			process.stdout.write("{}");
			process.exit(0);
		}
		failUnexpected(args);
		`,
	);
	const nonArray = runWatch(nonArrayBin, ["org/repo", "err0002", "--grace-seconds", "0", "--interval", "0"]);
	expect(nonArray.status).toBe(3);
	expect(nonArray.stderr).toContain("gh run list returned non-array JSON");

	const stateFile = join(root, "three-errors.txt");
	writeFileSync(stateFile, "0");
	const threeErrorsBin = makeFakeGh(
		"three-errors",
		`
		const fs = require("node:fs");
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			process.stdout.write(JSON.stringify({ workflows: [{ state: "active" }] }));
			process.exit(0);
		}
		if (expectRunList(args, "org/repo", "err0003")) {
			const n = Number(fs.readFileSync(${JSON.stringify(stateFile)}, "utf8")) + 1;
			fs.writeFileSync(${JSON.stringify(stateFile)}, String(n));
			if (n === 1) {
				process.stdout.write(JSON.stringify([
					{ databaseId: 601, name: "ci", status: "in_progress", conclusion: "", url: "https://example.test/601" }
				]));
				process.exit(0);
			}
			process.stderr.write("network timeout\\n");
			process.exit(1);
		}
		failUnexpected(args);
		`,
	);
	const threeErrors = runWatch(threeErrorsBin, ["org/repo", "err0003", "--grace-seconds", "0", "--interval", "0"]);
	expect(threeErrors.status).toBe(3);
	expect(threeErrors.stderr).toContain("ERROR org/repo err0003");
	expect(Number(readFileSync(stateFile, "utf8"))).toBe(4);

	for (const badArgs of [["org/repo"], ["org/repo", "abc", "--unknown"], ["org/repo", "abc", "--timeout", "-1"]]) {
		const bad = runWatch(apiFailBin, badArgs);
		expect(bad.status).toBe(3);
		expect(bad.stderr).toContain("Usage: watch-merge.mjs");
	}
});

test("reports a failed run beyond the first 50 results", () => {
	const bin = makeFakeGh("many-runs", `
		const args = process.argv.slice(2);
		if (expectApi(args, "org/repo")) {
			console.log(JSON.stringify({ workflows: [{ state: "active" }] }));
		} else if (args[0] === "run" && args[1] === "list") {
			const limit = Number(args[args.indexOf("--limit") + 1]);
			const runs = Array.from({ length: 51 }, (_, i) => ({
				databaseId: i + 1, name: "job-" + (i + 1), status: "completed",
				conclusion: i === 50 ? "failure" : "success"
			}));
			console.log(JSON.stringify(runs.slice(0, limit)));
		} else if (expectRunViewLog(args, "org/repo", 51)) {
			console.log("last job failed");
		} else failUnexpected(args);
	`);
	const res = runWatch(bin, ["org/repo", "abc1234", "--grace-seconds", "0"]);
	expect(res.status).toBe(1);
	expect(res.stdout.match(/^- job-/gm)).toHaveLength(51);
	expect(res.stdout).toContain("job-51 [failure]");
	expect(res.stdout).toContain("last job failed");
});
