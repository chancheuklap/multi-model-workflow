---
name: perf-issue
description: "Use for a one-off performance fix or a diagnosis of a live symptom, CPU profile, heap snapshot or captured trace."
---

# Perf issue

For sustained improvement against a metric rather than a one-off fix, use [hillclimb](../hillclimb/SKILL.md). For pure live or captured-trace diagnosis without a fix, use [Forensics](FORENSICS.md).

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

In Codex Cloud, for projects with `.agents/checks.json`, follow [repo-checks](../repo-checks/SKILL.md#codex-cloud) for builds, checks, verification commands, commits and pushes. Pass this instruction to subagents.

1. Before measuring, use [principle-explain-the-number](../principle/EXPLAIN-THE-NUMBER.md) to identify the result that would change the decision. Capture a baseline trace using the project's `verify-<app>` for the affected surface, or [verify-this](../verify-this/SKILL.md) if none matches. Vet the baseline, and each later number, under [New performance measurements](../principle/EXPLAIN-THE-NUMBER.md#new-performance-measurements).
2. Trace the code to ground hypotheses. Don't claim a perf ceiling without running it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. Apply [principle-start-from-what-exists](../principle/START-FROM-WHAT-EXISTS.md) when choosing a new mechanism such as a cache or a concurrency strategy. If it crosses a function boundary, [codebase-design](../codebase-design/SKILL.md) first. Implement single small fixes directly when context is already loaded, or delegate parallel, isolated, or larger changes to a fresh subagent.

   Before native dispatch, read `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Use the `PR owner` model and effort for implementation and `Reader` for read-only measurement or interpretation. Give each writer its own worktree and scope. Have it return the diff and evidence without opening a PR.

   When delegating measurement or interpretation, include the workload, baseline and [principle-explain-the-number](../principle/EXPLAIN-THE-NUMBER.md) in the assignment. Review the diff. Capture a post-fix trace.
   Apply [principle-sequence-verifiable-units](../principle/SEQUENCE-VERIFIABLE-UNITS.md), verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff) per [principle-prove-it-works](../principle/PROVE-IT-WORKS.md).
   When the optimization touches `covered code` or guarded state (such as concurrency, locks, retries, or caching), run every matching project formal verification skill, use [maintain-formal-verification-skill](../maintain-formal-verification-skill/SKILL.md) for drift, and confirm each `property` still holds.
5. Cite the measurement in the PR.
6. When authorized to open a PR, follow [Diff cleanup](../implement/PR-OWNER.md#diff-cleanup) and [Open the PR](../implement/PR-OWNER.md#open-the-pr).

**Reply:** baseline and post-fix measurements with run counts, ranges and limiter, delta, artifact path.
