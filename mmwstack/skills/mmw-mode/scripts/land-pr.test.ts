import { test, expect } from "bun:test";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = join(import.meta.dir, "land-pr.mjs");
const target = "project/example";
const base = "a".repeat(40);
const head = "b".repeat(40);
const merge = "c".repeat(40);

function exercise(scenario: string, confirm = false, replay = false) {
	const dir = mkdtempSync(join(tmpdir(), "land-pr-"));
	const gh = join(dir, "gh");
	const events = join(dir, "events");
	writeFileSync(events, "");
	writeFileSync(gh, `#!/usr/bin/env node
const fs = require("node:fs");
const [api, path, ...options] = process.argv.slice(2);
const scenario = ${JSON.stringify(scenario)};
const events = ${JSON.stringify(events)};
const writes = () => fs.readFileSync(events, "utf8").split("\\n").filter(line => line === "merge").length;
const record = (action) => fs.appendFileSync(events, action + "\\n");
const respond = (value) => console.log(JSON.stringify(value));
const base = ${JSON.stringify(base)};
const target = ${JSON.stringify(target)};
const head = ${JSON.stringify(head)};
const merge = ${JSON.stringify(merge)};
const pull = "repos/example/project/pulls/5";
if (api !== "api") process.exit(90);
if (path === pull) {
	record("pull");
	const merged = scenario === "existing" || (writes() > 0 && !["protection", "source-race"].includes(scenario));
	respond({
		state: merged ? "closed" : "open", merged, draft: scenario === "draft",
		head: { sha: scenario === "source-moved" ? "d".repeat(40) : head },
		base: { ref: scenario === "retargeted" ? "wrong" : target },
		merge_commit_sha: merged ? merge : null,
	});
} else if (path === "repos/example/project/git/ref/heads/project/example") {
	record("tip");
	respond({ object: { sha: scenario === "target-moved" ? "d".repeat(40) : base } });
} else if (path === pull + "/merge") {
	if (options.join(" ") !== "--method PUT -f sha=" + head + " -f merge_method=merge") process.exit(91);
	record("merge");
	if (scenario === "protection" || scenario === "source-race" || scenario === "lost-response") {
		console.error(scenario === "protection" ? "required status pending" : scenario === "source-race" ? "head does not match" : "connection reset");
		process.exit(1);
	}
	respond({ merged: true, sha: merge });
} else if (path === "repos/example/project/git/commits/" + merge) {
	record("commit");
	respond({ sha: merge, parents: [
		{ sha: scenario === "target-raced" ? "d".repeat(40) : base },
		...(scenario === "wrong-method" ? [] : [{ sha: head }]),
	] });
} else process.exit(92);
`);
	chmodSync(gh, 0o755);
	try {
		const run = (confirmOnly: boolean) => spawnSync("node", [
			script, "example/project", "5", target, base, head, ...(confirmOnly ? ["--confirm"] : []),
		], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH}` }, timeout: 5000 });
		const first = run(confirm);
		const second = replay ? run(true) : undefined;
		return { first, second, actions: readFileSync(events, "utf8").trim().split("\n") };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

test("confirms the merge commit and does not merge again after a lost reply", () => {
	const { first, second, actions } = exercise("lost-response", false, true);
	const expected = { status: "merged", target, base, head, mergeCommit: merge };
	expect(first.status).toBe(0);
	expect(JSON.parse(first.stdout)).toEqual(expected);
	expect(second?.status).toBe(0);
	expect(JSON.parse(second?.stdout ?? "")).toEqual(expected);
	expect(actions).toEqual(["pull", "tip", "merge", "pull", "commit", "pull", "commit"]);
});

test("keeps moved source, moved target, retargeted and draft PRs out of the merge call", () => {
	for (const scenario of ["source-moved", "target-moved", "retargeted", "draft"]) {
		const { first, actions } = exercise(scenario);
		expect(first.status).not.toBe(0);
		expect(actions).not.toContain("merge");
	}
});

test("leaves protected or concurrently changed heads unmerged without retry", () => {
	for (const scenario of ["protection", "source-race"]) {
		const { first, actions } = exercise(scenario);
		expect(first.status).not.toBe(0);
		expect(actions).toEqual(["pull", "tip", "merge", "pull"]);
	}
});

test("reports the actual commit as a discrepancy when an external race or wrong merge method changes parents", () => {
	for (const scenario of ["target-raced", "wrong-method"]) {
		const { first, actions } = exercise(scenario);
		expect(first.status).not.toBe(0);
		expect(first.stderr).toContain(merge);
		expect(first.stderr).toContain("unexpected parents");
		expect(actions.filter((action) => action === "merge")).toHaveLength(1);
	}
});

test("confirmation is read-only even if the PR is still open", () => {
	const { first, actions } = exercise("open", true);
	expect(first.status).not.toBe(0);
	expect(actions).toEqual(["pull"]);
});
