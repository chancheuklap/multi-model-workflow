#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";
import { githubReader, readinessBlocker } from "./ticket-frontier-github.mjs";

const usage = `Usage: land-pr.mjs <owner/repo> <pr-number> <target> <target-tip> <verified-head> [--expected-tree <sha>] [--confirm]

Use after the coordinator has prepared and authorized the exact head and
target tip. For a summary PR, pass the approved candidate's tree SHA with
--expected-tree. Request an immediate merge commit. Add --confirm to recover
a merge read-only after an interruption, keeping the original arguments.
Before a merge write, confirm the current forge checks, approvals and discussions.
JSON output confirms the actual commit and the tree when requested.
An error grants no permission to retry or advance the queue.`;

function github(path, ...args) {
	return JSON.parse(execFileSync("gh", ["api", path, ...args], {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
		timeout: 20_000,
		killSignal: "SIGKILL",
	}));
}

async function main(args) {
	if (args.length === 1 && ["-h", "--help"].includes(args[0])) {
		console.log(usage);
		return;
	}
	const { positionals, values } = parseArgs({
		args, allowPositionals: true,
		options: { confirm: { type: "boolean" }, "expected-tree": { type: "string" } },
	});
	const [repo, pr, target, base, head] = positionals;
	const { confirm, "expected-tree": expectedTree } = values;
	const sha = /^[a-f0-9]{40}$/;
	if (positionals.length !== 5 || (expectedTree !== undefined && !sha.test(expectedTree)) ||
		!/^[-\w.]+\/[-\w.]+$/.test(repo) || !/^[1-9]\d*$/.test(pr) || !target ||
		!sha.test(base) || !sha.test(head)) {
		throw new Error(usage);
	}
	const root = `repos/${repo}`;
	const pull = `${root}/pulls/${pr}`;
	let current = github(pull);
	let receipt;
	let writeError;

	if (!confirm && current.merged === false) {
		if (current.state !== "open" || current.draft !== false) throw new Error("PR is closed or draft");
		if (current.base?.ref !== target) throw new Error("PR target changed");
		if (current.head?.sha !== head) throw new Error("PR head changed");

		const url = `https://github.com/${repo}/pull/${pr}`;
		const canonicalUrl = current.html_url?.toLowerCase() === url.toLowerCase() ? current.html_url : url;
		const gate = await githubReader().readiness(canonicalUrl);
		const blocker = readinessBlocker(gate, canonicalUrl, target, head);
		if (blocker) throw new Error(`Landing blocked: ${blocker.reason}.`);
		const branch = target.split("/").map(encodeURIComponent).join("/");
		if (gate.targetTip !== base || github(`${root}/git/ref/heads/${branch}`).object?.sha !== base) {
			throw new Error("Target tip changed; reconcile merge preparation");
		}
		try {
			receipt = github(`${pull}/merge`, "--method", "PUT", "-f", `sha=${head}`, "-f", "merge_method=merge");
		} catch (err) {
			writeError = err;
		}
		current = github(pull);
	}
	if (current.merged !== true) {
		const detail = writeError?.stderr?.trim() || writeError?.message || receipt?.message;
		throw new Error(`Merge not confirmed${detail ? `: ${detail}` : ""}`);
	}

	const mergeCommit = current.merge_commit_sha;
	if (!sha.test(mergeCommit)) throw new Error("Merged PR has no confirmed commit");
	if ((receipt && (receipt.merged !== true || receipt.sha !== mergeCommit)) ||
		current.base?.ref !== target || current.head?.sha !== head) {
		throw new Error(`Merged commit ${mergeCommit} has an unexpected receipt, target or head`);
	}
	const commit = github(`${root}/git/commits/${mergeCommit}`);
	if (commit.sha !== mergeCommit || commit.parents?.length !== 2 ||
		commit.parents[0].sha !== base || commit.parents[1].sha !== head) {
		throw new Error(`Merged commit ${mergeCommit} has unexpected parents; reconcile the actual merge`);
	}
	const tree = commit.tree?.sha;
	if (expectedTree && tree !== expectedTree) {
		throw new Error(`Merged commit ${mergeCommit} has unexpected tree ${tree ?? "(unavailable)"}; expected ${expectedTree}. Reconcile the actual merge.`);
	}
	console.log(JSON.stringify({ status: "merged", target, base, head, mergeCommit,
		...(expectedTree && { tree }), ...(current.merged_at && { mergedAt: current.merged_at }) }));
}

try {
	await main(process.argv.slice(2));
} catch (err) {
	console.error(err.stderr?.trim() || err.message);
	process.exitCode = 1;
}
