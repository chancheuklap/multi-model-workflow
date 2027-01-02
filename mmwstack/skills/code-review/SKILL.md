---
name: code-review
description: "Read-only project branch review on Standards, Spec, and Tests. Use on operator request or from Shipping project closeout."
---

# Code review

One fresh reviewer per applicable axis checks the agreed range once. Reuse the reports on pickup. The writer fixes the accepted set directly without another review. This skill returns checked findings to its invoker. The caller owns any subsequent delivery.

## Frame

From Shipping project closeout, use the recorded project tip, integration tip and merge base. On direct invocation, freeze those revisions for the operator's named project and integration branch. Review the diff from that merge base to the recorded project tip.

Project review reads the entire agreed scope. Read the spec and landed execution tickets for the agreed scope. List undelivered tickets as limitations. If no spec exists, record `Spec: none` and skip that axis. In Shipping project closeout include the reason. An unreadable spec is missing proof for that axis. Report it as `not run` and continue the other axes with the available sources.

## Fan out

Reuse an existing clean checkout already at the reviewed commit, or create one detached-HEAD read-only checkout at that commit with no review branches. Use the saved axis report when available. In Shipping project closeout, bind each applicable Standards, Spec and Tests axis to the original project review and reviewed commit. Use the same identity after a new head, rebase, reopened PR, ticket split, owner change, context compaction, rollback or move between hosts. Read back the native assignment and any published evidence before dispatch or interpreting a missing result. Confirm the exact revision, original criteria, and independent reviewer. Save the new attempt or retry with its launch identity before using the native tool. A lost response leaves that launch pending until reconciled. Dispatch the eligible axes in parallel via [host-dispatch](../host-dispatch/SKILL.md) with the `code review` role. Give each the shared checkout path, frozen diff range, spec or its recorded status and landed tickets, the standards files that govern the changed paths (including root or path-scoped agent instruction files, `CODING_STANDARDS.md`, `docs/RULES.md`, and referenced ADRs), and the reference for its axis. The reviewer leaves the reviewed files unchanged and pushes nothing. Include the instruction to [assess the finding](../mmw-mode/references/assess-findings.md) before reporting a blocker when attribution is unclear, evidence conflicts, or the supported path is disputed.

| Axis | Reference |
| --- | --- |
| Standards | [references/standards-reviewer.md](references/standards-reviewer.md) |
| Spec | [references/spec-reviewer.md](references/spec-reviewer.md) |
| Tests | [references/tests-reviewer.md](references/tests-reviewer.md) |

Wait for every applicable report. For a missing report in Shipping project closeout, reconcile the pending launch or wait for the active check. Count a check once its start is proven. Reserve and try one fresh launch of that same check with the configured role and model only when native evidence proves the first launch did not start and can no longer start. If the retry cannot start, the start remains uncertain after reconciliation, or a started check cannot produce a result, preserve the evidence and report `not run`. Pause and escalate the affected scope. A completed result found later can still be recovered from its original reviewer. For an uncertain project review state, use `node "<mmw-mode-dir>/scripts/verification-limits.mjs" --help` for the reconciled input and decision fields. On a direct call use the recovery steps in [host-dispatch](../host-dispatch/SKILL.md#not-run). Report missing proof with the unresolved axis.

## Check

Check findings against the reviewed commit and the cited rules, requirements and code. [Assess the findings](../mmw-mode/references/assess-findings.md) when attribution is unclear, evidence conflicts, or deciding whether a trigger belongs to a supported path could change the conclusion. For each supported finding, say whether the change introduced the defect, the defect already existed, or its cause is uncertain. A valid finding does not authorize a repair by itself.

A **hard finding** is a documented-standard breach, a spec finding, or a test finding you kept. A **judgement call** is a baseline smell.

Remove a checkout created for the review after its reviewers have stopped and the evidence has been retained.

## Report

Return to the invoker the reviewed commit and, for each axis, the supported finding count, the dropped findings with reasons, and what stayed unverified. Mark each kept finding a hard finding or a judgement call, and keep judgement calls under their axis.

Any new review requires a new operator request. Issue writes and repairs belong to the caller's authorized delivery workflow.
