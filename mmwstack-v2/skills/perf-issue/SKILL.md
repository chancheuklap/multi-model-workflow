---
name: perf-issue
description: "Use for a one-off performance fix or a diagnosis of a live symptom, CPU profile, heap snapshot or captured trace."
---

# Perf issue

If the caller needs only the performance mantras, use step 2 and return their order. For sustained improvement against a metric rather than a one-off fix, call the Skill tool with "hillclimb". For pure live or captured-trace diagnosis without a fix, read [FORENSICS.md](FORENSICS.md).

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

In Codex Cloud, for projects with `.agents/checks.json`, call the Skill tool with "repo-checks" and follow its **Codex Cloud** section for builds, checks, verification commands, commits and pushes. Pass this instruction to subagents.

1. Before measuring, call the Skill tool with "principle" and use **Explain the Number** to identify the result that would change the decision. To capture a baseline trace for the affected surface, call the Skill tool with the matching project skill (`verify-<app>`) or with "verify-this" if none matches. Vet the baseline, and each later number, under **New performance measurements** in **Explain the Number**.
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
3. Plan the fix from the trace. Apply **Start From What Exists** when choosing a new mechanism such as a cache or a concurrency strategy. If it crosses a function boundary, call the Skill tool with "codebase-design" first. Implement single small fixes directly when context is already loaded, or delegate parallel, isolated, or larger changes to a fresh subagent.

   Before native dispatch, read `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Use the `PR owner` model and effort for implementation and `Reader` for read-only measurement or interpretation. Give each writer its own worktree and scope. Have it return the diff and evidence without opening a PR.

   When delegating measurement or interpretation, include the workload and baseline. Tell the subagent to call the Skill tool with "principle" and apply **Explain the Number**. Review the diff. Capture a post-fix trace.
   Apply **Sequence work into verifiable units**, verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff) per **Prove It Works**.
   When the optimization touches `covered code` or guarded state (such as concurrency, locks, retries, or caching), call the Skill tool separately for each matching project formal verification skill. For drift, call the Skill tool with "maintain-formal-verification-skill". Confirm each `property` still holds.
5. Cite the measurement in the PR.
6. When authorized to open a PR, call the Skill tool with "pr" for the PR owner’s **Diff cleanup** and **Open the PR** steps only.

**Reply:** baseline and post-fix measurements with run counts, ranges and limiter, delta, artifact path.
