#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PASS_CONCLUSIONS = new Set(["success", "skipped", "neutral"]);
const MAX_LOG_LINES = 120;
const QUERY_TIMEOUT_MS = 20_000;

const USAGE = `Usage: watch-merge.mjs <owner/repo> <commit-sha> [options]

Watch all GitHub Actions runs triggered by a merged commit until every run
finishes. Report each conclusion and print --log-failed for failed runs.

Options:
  --grace-seconds <n>   Allow this long for runs to register (default: 15)
  --interval <n>        Seconds between polls while runs are pending (default: 15)
  --timeout <n>         Seconds before returning partial results (default: 1800, 0 disables overall deadline)
  --since <timestamp>   Observe once using the confirmed merge time for discovery
  --require-deployment <name>   Require successful runs of this workflow
  --require-success     Require every observed workflow to conclude success
  -h, --help            Show this help

Exit codes:
  0  No triggered runs after grace wait, or all runs passed
  1  One or more runs failed/cancelled/timed_out/action_required/stale
  2  Runs or discovery pending after a single observation or watch deadline
  3  Unknown outcome or usage error
`;

function parseArgs(argv) {
	const positional = [];
	const opts = { graceSeconds: 15, interval: 15, timeout: 1800, help: false };
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === "-h" || arg === "--help") {
			opts.help = true;
		} else if (arg === "--require-success") {
			opts.requireSuccess = true;
		} else if (arg === "--require-deployment") {
			opts.deployment = argv[++i];
			if (!opts.deployment?.trim()) throw new Error("Expected the name of the required deployment workflow");
		} else if (arg === "--since") {
			opts.since = Date.parse(argv[++i]);
			if (!Number.isFinite(opts.since) || opts.since > Date.now()) throw new Error("Expected a confirmed merge timestamp");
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

function runGh(args, timeout = QUERY_TIMEOUT_MS) {
	const res = spawnSync("gh", args, { encoding: "utf8", timeout, killSignal: "SIGKILL" });
	return {
		code: res.status ?? 1,
		stdout: res.stdout ?? "",
		stderr: res.error?.message ?? res.stderr ?? "",
	};
}

function listCommitRuns(repo, sha, query, observe, limit = 50) {
	const res = query([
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
	observe(parsed);
	if (parsed.length === limit) {
		if (limit >= 1000) throw new Error("Cannot confirm complete GitHub run listing at 1000 results");
		listCommitRuns(repo, sha, query, observe, Math.min(limit * 2, 1000));
	}
}

function readFailedLog(repo, runId, query) {
	const res = query(["run", "view", String(runId), "--repo", repo, "--log-failed"]);
	if (res.code !== 0) return `(failed log unavailable: ${res.stderr.trim()})`;
	const text = (res.stdout || res.stderr || "").trim();
	if (!text) return "(no failed log output)";
	const lines = text.split(/\r?\n/);
	if (lines.length <= MAX_LOG_LINES) return lines.join("\n");
	return `...(truncated to last ${MAX_LOG_LINES} lines)\n${lines.slice(-MAX_LOG_LINES).join("\n")}`;
}

function formatRun(run) {
	const state = run.status === "completed" ? (run.conclusion || "unknown") : run.status;
	return `${run.name} [${state}] ${run.url || `#${run.databaseId}`}`.replace(/[\r\n]+/g, " ");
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
	const deadline = timeout > 0 ? Date.now() + timeout * 1000 : Infinity;
	const query = (args) => {
		const remaining = Math.ceil(deadline - Date.now());
		if (remaining <= 0) throw new Error("Watch deadline reached during run discovery");
		return runGh(args, Math.min(QUERY_TIMEOUT_MS, remaining));
	};

	const observed = new Map();
	const observe = (runs) => {
		for (const run of runs) {
			if (!Number.isSafeInteger(run?.databaseId) || !run.status) {
				throw new Error("GitHub returned an incomplete run record");
			}
			const previous = observed.get(run.databaseId);
			if (run.status === "completed" && run.conclusion &&
				(previous?.status !== run.status || previous.conclusion !== run.conclusion)) {
				process.stdout.write(`OBSERVED ${formatRun(run)}\n`);
			}
			observed.set(run.databaseId, run);
		}
	};
	let deploymentPassed = false;
	const report = (status, detail, code) => {
		process.stdout.write([status, repo, sha, detail].filter(Boolean).join(" ") + "\n");
		if (deploymentPassed) process.stdout.write(`DEPLOYMENT PASS ${repo} ${sha}\n`);
		for (const run of observed.values()) process.stdout.write(`- ${formatRun(run)}\n`);
		for (const run of observed.values()) {
			if (run.status === "completed" && run.conclusion && !PASS_CONCLUSIONS.has(run.conclusion)) {
				process.stdout.write(`\n--- Failed log: ${run.name} (${run.databaseId}) ---\n`);
				if (Date.now() < deadline) {
					try {
						process.stdout.write(`${readFailedLog(repo, run.databaseId, query)}\n`);
						continue;
					} catch (err) {
						process.stderr.write(`${err.message}\n`);
					}
				}
				process.stdout.write("(watch deadline reached; fetch the failed run log separately)\n");
			}
		}
		return code;
	};

	let discoveryDeadline = parsed.opts.since === undefined ? undefined : parsed.opts.since + graceSeconds * 1000;
	let consecutiveErrors = 0;
	let lastError;
	while (Date.now() < deadline) {
		const listedAt = Date.now();
		deploymentPassed = false;
		try {
			listCommitRuns(repo, sha, query, observe);
			lastError = undefined;
			consecutiveErrors = 0;
			discoveryDeadline ??= Date.now() + graceSeconds * 1000;
			const runs = [...observed.values()];
			const pending = runs.some((run) => run.status !== "completed");
			const discoveryComplete = graceSeconds === 0 || listedAt >= discoveryDeadline;
			const deployment = parsed.opts.deployment && runs.filter(run => run.name === parsed.opts.deployment);
			deploymentPassed = discoveryComplete && deployment?.length
				&& deployment.every(run => run.status === "completed" && run.conclusion === "success");
			if (!pending && discoveryComplete) {
				const required = deployment || (parsed.opts.requireSuccess ? runs : undefined);
				if (runs.some(run => !run.conclusion)) return report("UNKNOWN", "(missing conclusion)", 3);
				const failed = runs.filter(run => !PASS_CONCLUSIONS.has(run.conclusion)).length;
				if (failed) return report("FAIL", `(${failed} failed, 0 pending)`, 1);
				if (required && (!required.length || required.some(run => run.conclusion !== "success"))) {
					return report("PENDING", "(required deployment success not observed)", 2);
				}
				if (!runs.length) return report("NO_RUNS", "", 0);
				return report("PASS", `(${runs.length} runs)`, 0);
			}
		} catch (err) {
			lastError = err;
			consecutiveErrors += 1;
			if (consecutiveErrors >= 3) break;
		}
		const pending = [...observed.values()].some((run) => run.status !== "completed");
		const remaining = discoveryDeadline - Date.now();
		if (parsed.opts.since !== undefined) return lastError ? report("UNKNOWN", "(read failed)", 3)
			: report("PENDING", "(discovery or runs are in progress)", 2);
		const delay = !lastError && !pending && remaining > 0 ? remaining : interval * 1000 * 2 ** Math.max(0, consecutiveErrors - 1);
		const wait = Math.min(delay, deadline - Date.now());
		if (wait > 0) await sleep(wait);
	}

	if (lastError) {
		process.stderr.write(`ERROR ${repo} ${sha}: ${lastError.message}\n`);
		return report("UNKNOWN", "", 3);
	}
	const pending = [...observed.values()].filter((run) => run.status !== "completed").length;
	if (pending) return report("TIMEOUT", `(${pending} pending)`, 2);
	return report("UNKNOWN", "(discovery incomplete)", 3);
}

process.exitCode = await main();
