#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PASS_CONCLUSIONS = new Set(["success", "skipped", "neutral"]);
const MAX_LOG_LINES = 120;

const USAGE = `Usage: watch-merge.mjs <owner/repo> <commit-sha> [options]

Watch all GitHub Actions runs triggered by a merged commit until every run
finishes. Report each conclusion and print --log-failed for failed runs.

Options:
  --grace-seconds <n>   Allow this long for runs to register (default: 15)
  --interval <n>        Seconds between polls while runs are pending (default: 15)
  --timeout <n>         Max seconds to watch before exiting 2 (default: 1800)
  -h, --help            Show this help

Exit codes:
  0  No active workflows, no triggered runs after grace wait, or all runs passed
  1  One or more runs failed/cancelled/timed_out/action_required/stale
  2  Timed out while runs remained pending
  3  Usage error or repeated gh query failure
`;

function parseArgs(argv) {
	const positional = [];
	const opts = { graceSeconds: 15, interval: 15, timeout: 1800, help: false };
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "-h" || arg === "--help") {
			opts.help = true;
		} else if (arg === "--grace-seconds" || arg === "--interval" || arg === "--timeout") {
			const raw = argv[++i];
			const val = Number(raw);
			if (raw === undefined || !Number.isFinite(val) || val < 0) {
				throw new Error(`Invalid value for ${arg}: ${raw}`);
			}
			if (arg === "--grace-seconds") opts.graceSeconds = val;
			else if (arg === "--interval") opts.interval = val;
			else opts.timeout = val;
		} else if (arg.startsWith("-")) {
			throw new Error(`Unknown option: ${arg}`);
		} else {
			positional.push(arg);
		}
	}
	return { positional, opts };
}

function runGh(args) {
	const res = spawnSync("gh", args, { encoding: "utf8" });
	return {
		code: res.status ?? 1,
		stdout: res.stdout ?? "",
		stderr: res.stderr ?? "",
		error: res.error,
	};
}

function hasActiveWorkflows(repo) {
	const res = runGh(["api", `repos/${repo}/actions/workflows`]);
	if (res.code !== 0) {
		throw new Error(`gh api workflows failed (exit ${res.code}): ${res.stderr.trim()}`);
	}
	const parsed = JSON.parse(res.stdout || "{}");
	const workflows = Array.isArray(parsed.workflows) ? parsed.workflows : [];
	return workflows.some((wf) => wf && wf.state === "active");
}

function listCommitRuns(repo, sha, limit = 50) {
	const res = runGh([
		"run",
		"list",
		"--repo",
		repo,
		"--commit",
		sha,
		"--limit",
		String(limit),
		"--json",
		"databaseId,name,status,conclusion,url",
	]);
	if (res.code !== 0) {
		throw new Error(`gh run list failed (exit ${res.code}): ${res.stderr.trim()}`);
	}
	const parsed = JSON.parse(res.stdout || "[]");
	if (!Array.isArray(parsed)) {
		throw new Error("gh run list returned non-array JSON");
	}
	if (parsed.length === limit) {
		if (limit >= 1000) throw new Error("Cannot confirm complete GitHub run listing at 1000 results");
		return listCommitRuns(repo, sha, Math.min(limit * 2, 1000));
	}
	return parsed;
}

function readFailedLog(repo, runId) {
	const res = runGh(["run", "view", String(runId), "--repo", repo, "--log-failed"]);
	const text = (res.stdout || res.stderr || "").trim();
	if (!text) return "(no failed log output)";
	const lines = text.split(/\r?\n/);
	if (lines.length <= MAX_LOG_LINES) return lines.join("\n");
	return `...(truncated to last ${MAX_LOG_LINES} lines)\n${lines.slice(-MAX_LOG_LINES).join("\n")}`;
}

function formatRun(run) {
	const state = run.status === "completed" ? (run.conclusion || "unknown") : run.status;
	return `- ${run.name} [${state}] ${run.url || `#${run.databaseId}`}`;
}

async function main() {
	let parsed;
	try {
		parsed = parseArgs(process.argv.slice(2));
	} catch (err) {
		process.stderr.write(`${err.message}\n${USAGE}`);
		return 3;
	}
	if (parsed.opts.help) {
		process.stdout.write(USAGE);
		return 0;
	}
	if (parsed.positional.length !== 2) {
		process.stderr.write(`Expected <owner/repo> <commit-sha>\n${USAGE}`);
		return 3;
	}

	const [repo, sha] = parsed.positional;
	const { graceSeconds, interval, timeout } = parsed.opts;
	const startedAt = Date.now();

	let active;
	try {
		active = hasActiveWorkflows(repo);
	} catch (err) {
		process.stderr.write(`ERROR ${repo} ${sha}: ${err.message}\n`);
		return 3;
	}
	if (!active) {
		process.stdout.write(`NO_WORKFLOWS ${repo} ${sha}\n`);
		return 0;
	}

	let runs;
	let listedAt;
	let discoveryDeadline;
	try {
		runs = listCommitRuns(repo, sha);
		listedAt = Date.now();
		discoveryDeadline = listedAt + graceSeconds * 1000;
		if (runs.length === 0 && graceSeconds > 0) {
			await sleep(graceSeconds * 1000);
			runs = listCommitRuns(repo, sha);
			listedAt = Date.now();
		}
	} catch (err) {
		process.stderr.write(`ERROR ${repo} ${sha}: ${err.message}\n`);
		return 3;
	}

	if (runs.length === 0) {
		process.stdout.write(`NO_RUNS ${repo} ${sha}\n`);
		return 0;
	}

	const observed = new Map(runs.map((run) => [run.databaseId, run]));
	let consecutiveErrors = 0;
	while (true) {
		const failed = runs.filter(
			(r) => r.status === "completed" && !PASS_CONCLUSIONS.has(String(r.conclusion || "").toLowerCase()),
		);
		const pending = runs.filter((r) => r.status !== "completed");
		const settled = pending.length === 0 && listedAt >= discoveryDeadline;

		if (settled && failed.length > 0) {
			process.stdout.write(`FAIL ${repo} ${sha} (${failed.length} failed, ${pending.length} pending)\n`);
			for (const run of runs) process.stdout.write(`${formatRun(run)}\n`);
			for (const run of failed) {
				process.stdout.write(`\n--- Failed log: ${run.name} (${run.databaseId}) ---\n`);
				process.stdout.write(`${readFailedLog(repo, run.databaseId)}\n`);
			}
			return 1;
		}

		if (settled) {
			process.stdout.write(`PASS ${repo} ${sha} (${runs.length} runs)\n`);
			for (const run of runs) process.stdout.write(`${formatRun(run)}\n`);
			return 0;
		}

		const elapsedSeconds = (Date.now() - startedAt) / 1000;
		if (timeout > 0 && elapsedSeconds >= timeout) {
			process.stdout.write(`TIMEOUT ${repo} ${sha} (${pending.length} pending)\n`);
			for (const run of runs) process.stdout.write(`${formatRun(run)}\n`);
			return 2;
		}

		const discoveryRemaining = discoveryDeadline - Date.now();
		const wait = pending.length === 0 && discoveryRemaining > 0 ? discoveryRemaining : interval * 1000;
		if (wait > 0) await sleep(wait);

		try {
			const pollStartedAt = Date.now();
			for (const run of listCommitRuns(repo, sha)) observed.set(run.databaseId, run);
			runs = [...observed.values()];
			listedAt = pollStartedAt;
			consecutiveErrors = 0;
		} catch (err) {
			consecutiveErrors += 1;
			if (consecutiveErrors >= 3) {
				process.stderr.write(`ERROR ${repo} ${sha}: ${err.message}\n`);
				return 3;
			}
		}
	}
}

process.exitCode = await main();
