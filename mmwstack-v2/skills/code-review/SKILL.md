---
name: code-review
description: "Read-only project branch review on Standards, Spec, and Tests. Use when asked to review a project branch."
---

# Code review

One fresh reviewer per applicable axis checks the agreed range once. Reuse the reports on pickup. The writer fixes the accepted set directly without another review. This skill returns checked findings to its invoker. The caller owns any subsequent delivery.

## Frame

Freeze the project tip, integration tip and merge base for the named project and integration branch. Review the diff from that merge base to the recorded project tip.

Read the spec and landed execution tickets for the agreed scope. List undelivered tickets as limitations. If no spec exists, record `Spec: none` and skip that axis. An unreadable spec is missing proof.

## Fan out

Reuse an existing clean checkout already at the reviewed commit, or create one detached-HEAD read-only checkout at that commit with no review branches. Before dispatch, use the `Code reviewer` row of `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Dispatch one fresh sub-agent per applicable axis in parallel, skipping axes with saved reports. Give each the shared checkout path, frozen diff range, spec and landed tickets, the standards files that govern the changed paths (including root or path-scoped agent instruction files, `CODING_STANDARDS.md`, `docs/RULES.md`, and referenced ADRs), and the reference for its axis. The reviewer leaves the reviewed files unchanged and pushes nothing. Include the instruction to assess the finding before reporting a blocker.

| Axis | Reference |
| --- | --- |
| Standards | [STANDARDS-REVIEWER.md](STANDARDS-REVIEWER.md) |
| Spec | [SPEC-REVIEWER.md](SPEC-REVIEWER.md) |
| Tests | [TESTS-REVIEWER.md](TESTS-REVIEWER.md) |

Wait for every applicable report. Use the saved axis report when available. Report missing proof with the unresolved axis.

## Check

Assess the findings against the reviewed commit and the cited rules, requirements and code. For each supported finding, say whether the change introduced the defect, the defect already existed, or its cause is uncertain. A valid finding does not authorize a repair by itself.

A **hard finding** is a documented-standard breach, a spec finding, or a test finding you kept. A **judgement call** is a baseline smell.

Remove a checkout created for the review after its reviewers have stopped and the evidence has been retained.

## Report

Return to the invoker the reviewed commit and, for each axis, the supported finding count, the dropped findings with reasons, and what stayed unverified. Mark each kept finding a hard finding or a judgement call, and keep judgement calls under their axis.

Any new review requires a new operator request. Issue writes and repairs belong to the caller's authorized delivery workflow.
