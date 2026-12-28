### Shipping

**The coordinator owns merge, issue closeout, and post-merge monitoring.** On pickup or an uncertain write, read the PR and saved landing evidence first. A confirmed merge goes directly to step 3.

1. **Reconcile the independent verification.** Read the PR verifier's original publication and its native assignment identity. Match the verified head, original acceptance criteria, verdict conditions, applicable runtime and formal evidence, and readiness receipts. A shared GitHub account or an owner's relay does not prove authorship. Ask the same verifier to clarify disputed evidence. Apply [Assess reported findings](../references/assess-findings.md) before treating a report as a blocker. The coordinator checks applicability without repeating acceptance verification.

   For a summary PR, use the [checked summary candidate](../references/project-closeout.md#prepare-the-summary) as verification evidence and continue to step 2. For Autopilot-full child, repair and upkeep PRs, reconcile the [PR owner handoff](../references/autopilot-owner.md#2-open-pr-babysit-and-handoff) under [verification limits](../references/verification-limits.md). For other standalone Shipping, settle pending edits and invoke [host-dispatch](../../host-dispatch/SKILL.md) with the [PR verifier method](../references/pr-verifier.md).

2. **Prepare and merge the authorized revision.** Apply [Merge preparation](../references/merge-preparation.md). Only the coordinator merges. An active Autopilot grant covers its assigned child PRs. Standalone, summary and operator-reserved PRs require the operator's go in chat. Preserve draft and forge gates. Serialize merges into each target, including when a response is uncertain. Before writing, retain the PR, authorized head, prepared target tip, and verdict or summary-check reference in the existing assignment or PR record.

   Run `node <mmw-mode-dir>/scripts/land-pr.mjs <owner/repo> <pr-number> <target> <prepared-tip> <authorized-head>`. If using native tools instead, re-read the PR and target tip immediately before requesting an immediate merge commit with the expected head SHA. Confirm the actual PR target, head, merge SHA, and the commit's two parents in target-tip, head order. Never squash, rebase-merge, auto-merge, or bypass forge protection. The forge checks the head in the write but cannot atomically pin the target tip. If an external update changes the actual merge, report the real commit and hold dependent work until its landing evidence is reconciled.

3. **Recover only unfinished landing work.** Follow [Post-merge progress](../references/post-merge-progress.md) from the confirmed merge commit. Advance the affected frontier while monitoring continues. Collect required terminal outcomes before declaring completion.

4. **Close out a project branch.** From the root project's run, enter or resume [Project closeout](../references/project-closeout.md) after the required child deliveries and post-merge work complete. A repair, upkeep, or summary delivery returns to its current closeout step after step 3.

**Reply:** Report the verdict and verifier, confirmed merge, post-merge outcomes, and any required work that remains.
