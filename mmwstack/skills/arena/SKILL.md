---
name: arena
description: "Run two parallel candidates, pick a base, and graft the losers' best parts. Use for 'throw it in the arena' or non-trivial artifacts risking the wrong shape."
---

# Arena

Start a checklist with one entry per phase (Frame, Fan out, Judge, Pick, Graft, Verify) before launching anything.

## Phase A: Frame

Every candidate gets the same prompt, so the prompt is the contract. When the task assigns each candidate a design direction, the direction is the only line that differs.

1. State the artifact each candidate is producing. For an implementation, include the execution ticket URL in the task each candidate receives. When the candidates will write or change tests, put the expected behavior and "Invoke [write-tests](../write-tests/SKILL.md) before writing or changing tests" in their shared prompt.
   Put only the applicable instructions below in both runners’ shared grounding.
   - When an existing behavior or constraint shapes the candidate, trace its callers per [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md). Preserve approved choices under [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md).
   - For an open design, distinguish requirements from assumptions with [principle-first-principles-thinking](../mmw-mode/references/principles/first-principles-thinking.md).
   - Give both runners the prior findings. Include [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) when an open design or nontrivial implementation choice remains. For a small local helper, point to neighboring implementations.
   - Before adding a mechanism, apply [principle-subtract-before-you-add](../mmw-mode/references/principles/subtract-before-you-add.md). For persistent states or cross-module contracts, use [principle-model-the-domain](../mmw-mode/references/principles/model-the-domain.md).
2. Derive the rubric, 3-6 concrete gradeable criteria for what success looks like on *this* task. It is the picker's tool in Phase D. Candidates only see the task.
3. Resolve the `arena runners` role via [host-dispatch](../host-dispatch/SKILL.md). Use exactly two entries, one per runner, including repeats. If more design directions are proposed, choose the two that best distinguish the alternatives; do not add runners.
4. Give each candidate its own output location that the parent and judge can read (a git worktree where possible, otherwise `/tmp/mmw/arena/<slug>/candidate-<n>/`), per the [principle-separate-before-serializing-shared-state](../mmw-mode/references/principles/separate-before-serializing-shared-state.md) principle skill.

## Phase B: Fan out

Spawn both runners in parallel, each in a fresh context. Follow [host-dispatch](../host-dispatch/SKILL.md). Give each only the task, the path to the shared grounding, its own output path, and instructions to produce the artifact and a short rationale naming the alternatives it considered and what it rejected. Keep candidate work local for the parent to review.

If a candidate produces no output, continue with the remaining candidate and note the dropout.

## Phase C: Judge

After all Phase B candidates have finished and settled their output or been recorded as dropouts, spawn one fresh read-only judge via [host-dispatch](../host-dispatch/SKILL.md) using the single fixed `arena judge` role entry for the active host (including an explicitly inherited model). Candidates queued for capacity are still pending. Give the judge the finished artifacts by path label and the rubric.

Require evidence from the supplied artifacts for each score and flag unsupported claims. When a verdict depends on behavior spanning callers or handoffs, include [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md) in the judging instructions. When measured performance affects the score, give the judge [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md) for the supplied results only.

If the judge cannot run after [host-dispatch](../host-dispatch/SKILL.md) recovery and is not queued, pick the base yourself in Phase D and say the judge did not run. While you read in Phase D, the judge scores each candidate by path label on each rubric criterion and recommends a base with rationale. Never spawn the judge while candidates are still writing.

## Phase D: Pick a base

Read every candidate end to end before picking. Score each against the rubric criterion by criterion, not on holistic feel, and compare with the judge when Phase C ran one. Agreement on the base supports the pick. Read both rationales before deciding and check disagreements against the evidence and rubric.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API, per [principle-subtract-before-you-add](../mmw-mode/references/principles/subtract-before-you-add.md).

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate, not most of it. Fold each graft in by hand, per the [principle-first-principles-thinking](../mmw-mode/references/principles/first-principles-thinking.md) principle skill, so the result stays coherent under one mental model. Don't paste mechanically.

If the candidates converge on one shape, that is strong agreement. Note it and ship the consensus shape. No graft is needed. If they wildly diverge without assigned directions, check whether Phase A omitted a deciding constraint. If so, reframe and re-run. Otherwise use the rubric to choose between the alternatives.

## Phase F: Verify

Verify the synthesized artifact like any other output, per the [principle-prove-it-works](../mmw-mode/references/principles/prove-it-works.md) principle skill. If verification finds a problem the arena missed, possible causes include a missing constraint in Phase A (re-frame and re-run) or a missed graft from a candidate (go back to Phase E). Don't paper over it.

## Outputs

One synthesized artifact, with a short synthesis note alongside naming the base and why, the judge's verdict or that Phase C skipped the judge, each graft with its source candidate, what was rejected and why, any convergence or dropouts, and the verification result.
