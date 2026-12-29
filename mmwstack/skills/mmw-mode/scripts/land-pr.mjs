#!/usr/bin/env node
import { execFileSync } from "node:child_process";

const usage = `Usage: land-pr.mjs <owner/repo> <pr-number> <target> <target-tip> <verified-head> [--confirm]

Use after the coordinator has prepared and authorized the exact head and
target tip. Request an immediate merge commit. Add --confirm to recover a
merge read-only after an interruption. JSON output confirms the actual commit.
An error grants no permission to retry or advance the queue.`;

function github(path, ...args) {
	return JSON.parse(execFileSync("gh", ["api", path, ...args], {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
		timeout: 20_000,
		killSignal: "SIGKILL",
	}));
}

function main(args) {
	if (args.length === 1 && ["-h", "--help"].includes(args[0])) {
		console.log(usage);
		return;
	}
	const [repo, pr, target, base, head, mode] = args;
	const sha = /^[a-f0-9]{40}$/;
	if (args.length < 5 || args.length > 6 || (mode && mode !== "--confirm") ||
		!/^[-\w.]+\/[-\w.]+$/.test(repo) || !/^[1-9]\d*$/.test(pr) || !target ||
		!sha.test(base) || !sha.test(head)) {
		throw new Error(usage);
	}
	const root = `repos/${repo}`;
	const pull = `${root}/pulls/${pr}`;
	let current = github(pull);
	let receipt;
	let writeError;

	if (mode !== "--confirm" && current.merged === false) {
		if (current.state !== "open" || current.draft !== false) throw new Error("PR is closed or draft");
		if (current.base?.ref !== target) throw new Error("PR target changed");
		if (current.head?.sha !== head) throw new Error("PR head changed");
		const branch = target.split("/").map(encodeURIComponent).join("/");
		if (github(`${root}/git/ref/heads/${branch}`).object?.sha !== base) {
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
	console.log(JSON.stringify({ status: "merged", target, base, head, mergeCommit,
        ...(current.merged_at && { mergedAt: current.merged_at }) }));
}

try {
	main(process.argv.slice(2));
} catch (err) {
	console.error(err.stderr?.trim() || err.message);
	process.exitCode = 1;
}
