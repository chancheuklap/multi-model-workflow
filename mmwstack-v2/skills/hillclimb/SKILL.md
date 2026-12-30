---
name: hillclimb
description: "Use for sustained, iterative improvement of one measurable thing against a target. Measure one change per experiment and keep or revert it."
---

# Hillclimb

**You own the metric and the experiment's integrity. Supervise and review.** Delegate parallel hypotheses, isolated worktrees, or long coding runs; implement single small edits directly when context is already loaded. For sustained, iterative improvement of one measurable thing against a target. For a one-off fix, call the Skill tool with "diagnosing-bugs" or "perf-issue" as appropriate. This is the loop.

Call the Skill tool with "principle". Core discipline: one change, one measurement, keep or revert. Never stack untested changes, and never claim a win from code inspection (**Prove It Works**).

In Codex Cloud, for projects with `.agents/checks.json`, call the Skill tool with "repo-checks" and follow its **Codex Cloud** section for builds, checks, verification commands, commits and pushes. Pass this instruction to subagents.

1. Ground the workload and architecture before choosing the metric. Trace the target, name the realistic workload dimensions that can move the result (data size, history, state, concurrency), and select a case that reproduces the user's complaint. If no case reproduces it, fix the repro instead of hillclimbing. Then fix one metric, the direction that counts as better, and a checkable stop predicate that pairs a target with a floor on attempts so a lucky early win can't end the run (the example "at least 50% better than baseline and at least 10 iterations" is this shape). Use the user's numbers when given, otherwise agree them.
2. Reuse or build the measurement harness, prove its sensitivity, then freeze it (**Build the Lever**). Run contrasting realistic workloads and confirm the target case reproduces the symptom while easier cases separate as expected. If the harness cannot distinguish them, revise the workload or metric. For a performance metric, call the Skill tool with "benchmark-checklist" to vet the harness before freezing it. Have the harness print its error count and a count of the work done. Once frozen, one repeatable command emits the metric, sampled enough to clear the noise (median of N, not a single run). Record the baseline metric and a green run of the regression gate (the tests that must keep passing) before any change.
3. Open a local experiment log (`decision.tsv`, gitignored), one row per attempt: id, hypothesis, change, before, after, delta, tests, verdict (kept or reverted), note. Read it before each attempt.
4. When choosing a new optimization direction, including after a plateau, apply **Start From What Exists** to find approaches worth measuring. Ground each hypothesis in the architecture model from step 1, so it names a specific mechanism ("defer X off the boot path because it blocks first paint"), not "try memoizing something". For a perf metric, call the Skill tool with "perf-issue" only for the performance mantras in step 2 and order hypotheses accordingly. Borrow only their order, not that step's stop rule.
5. Loop, one hypothesis per iteration:
   - Implement a single small edit directly when context is already loaded, or hand isolated, parallel, or long attempts to a fresh subagent with a tight scope.
     Before native dispatch, read `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Use the `PR owner` model and effort for implementation and `Reader` for read-only measurement or interpretation. Give each subagent its hypothesis, worktree and regression gate. Have it return results and any changes without opening a PR.
     For a delegated performance measurement, give the subagent the frozen measurement command and tell it to call the Skill tool with "principle" and apply **Explain the Number** to interpret the result without changing the harness. When several independent hypotheses are live, fan them to parallel subagents, assigning each its own worktree (**Separate Before Serializing Shared State**).
   - Measure before and after with the frozen harness, and run the regression gate.
   - Accept only when the metric moves past noise and the gate stays green. Otherwise revert the change in full.
   - One commit per accepted fix, staging only the files you changed (`git add <files>`, never `-A`). Log the row either way, kept or reverted.
   Each iteration ends in a check before the next begins (**Sequence work into verifiable units**). If the run is unattended, arrange a wake-up (event watch or fixed-interval heartbeat) before waiting, and tell the user if checks stop when this session closes.
6. Push past the first plateau. When two or more fixes based on the same assumption fail the same check or patches stop improving the result, apply **Attack the Premise** before testing another fix. On a stall, several rejects in a row, pivot category, combine near-misses, re-read the source, or try something more radical before concluding the hill is climbed. Correctness and simplicity outrank the number. Revert a win that breaks behavior, and keep a simplification that holds the number (**Subtract Before You Add**).
7. Stop when the predicate is met, or when the remaining ideas are marginal and not worth their cost. Don't relax the predicate to meet it, and don't quit while cheap untried hypotheses remain. If you are stuck, surface it instead of spinning.
8. When authorized to open a PR, call the Skill tool with "pr" for the PR owner’s **Diff cleanup** and **Open the PR** steps only. Stack the accepted commits in the order they landed.

**Reply:** the metric and target, baseline to final with the percent delta (for performance, include run counts, ranges and the measured limiter), iterations run (kept vs reverted), each accepted fix on one line, the `decision.tsv` path, and the best idea you would try next if pushed further.
