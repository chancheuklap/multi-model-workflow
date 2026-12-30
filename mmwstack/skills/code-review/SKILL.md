---
name: code-review
description: "Read-only project branch review on Standards, Spec, and Tests. Use on operator request or from Shipping for project delivery."
---

# Code review

One fresh reviewer per applicable axis checks the agreed range once. Reuse the reports on pickup. The writer fixes the accepted set directly without another review. This skill returns checked findings to its invoker. The caller owns any subsequent delivery.

## Frame

For project delivery, use the project tip, integration tip and merge base supplied by Shipping. On direct invocation, freeze those revisions for the operator's named project and integration branch. Review the diff from that merge base to the recorded project tip.

Read the spec and landed execution tickets for the agreed scope. List undelivered tickets as limitations. If no spec exists, record `Spec: none` and skip that axis. For project delivery, include why no spec applies. If a spec is expected but unreadable, record missing proof for the Spec axis.

## Fan out

Reuse an existing clean checkout already at the reviewed commit, or create one detached-HEAD read-only checkout at that commit with no review branches. For project delivery, bind each axis to the original project review and reviewed commit. Check existing reports and native assignment records before dispatch. Record each eligible launch before starting it. Dispatch the applicable axes with available inputs in parallel via [host-dispatch](../host-dispatch/SKILL.md) with the `code review` role. Give each the shared checkout path, frozen diff range, spec or its recorded status, landed tickets, the standards files that govern the changed paths (including root or path-scoped agent instruction files, `CODING_STANDARDS.md`, `docs/RULES.md`, and referenced ADRs), and the reference for its axis. The reviewer leaves the reviewed files unchanged and pushes nothing. Point reviewers to [Assess reported findings](../mmw-mode/references/assess-findings.md) when attribution, evidence or a supported path is disputed.

| Axis | Reference |
| --- | --- |
| Standards | [references/standards-reviewer.md](references/standards-reviewer.md) |
| Spec | [references/spec-reviewer.md](references/spec-reviewer.md) |
| Tests | [references/tests-reviewer.md](references/tests-reviewer.md) |

Collect every applicable report. For a missing result, recover the original assignment or publication and wait for any active reviewer. Retry a launch once only if the host proves it did not and cannot start. If a started result is unrecoverable, the start remains uncertain, or the retry cannot start, preserve the assignment and evidence and return `not run` for the affected axis. A new commit or session does not renew an axis.

## Check

Check findings against the reviewed commit and the cited rules, requirements and code. If attribution, conflicting evidence or a doubtful supported path could change a conclusion, use [Assess reported findings](../mmw-mode/references/assess-findings.md). For each supported finding, say whether the change introduced the defect, the defect already existed, or its cause is uncertain. A valid finding does not authorize a repair by itself.

A **hard finding** is a documented-standard breach, a spec finding, or a test finding you kept. A **judgement call** is a baseline smell.

Remove a checkout created for the review after its reviewers have stopped and the evidence has been retained.

## Report

Return the frozen project tip, integration tip and merge base. For each axis, include the supported finding count, the dropped findings with reasons, and what stayed unverified. Mark each kept finding a hard finding or a judgement call, and keep judgement calls under their axis.

Any new review requires a new operator request. Issue writes and repairs belong to the caller's authorized delivery workflow.
