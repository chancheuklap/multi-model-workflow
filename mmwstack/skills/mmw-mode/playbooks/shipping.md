### Shipping

**The coordinator owns merge, issue closeout, and post-merge monitoring.** On pickup or an uncertain write, read the PR and saved landing evidence first. A confirmed merge goes directly to step 3.

1. **Reconcile the independent verification.** Read the PR verifier's original publication and its native assignment identity. Match the verified head, original acceptance criteria, verdict conditions, applicable runtime and formal evidence, and readiness receipts. A shared GitHub account or an owner's relay does not prove authorship. Ask the same verifier to clarify disputed evidence. Apply [Assess reported findings](../references/assess-findings.md) before treating a report as a blocker. The coordinator checks applicability without repeating acceptance verification.

   For Autopilot-full use the [PR owner handoff](autopilot-full.md#autopilot-full) and [verification limits](../references/verification-limits.md). For standalone Shipping, settle pending edits and invoke [host-dispatch](../../host-dispatch/SKILL.md) with the [PR verifier method](../references/pr-verifier.md). For a `project/<slug>` summary PR, use the passing merge-result check from step 4 in place of a per-PR verdict. Bind it to the checked head and target.

2. **Prepare and merge the authorized revision.** Apply [Merge preparation](../references/merge-preparation.md). Only the coordinator merges. An active Autopilot grant covers its assigned child PRs. Standalone, summary and operator-reserved PRs require the operator's go in chat. Preserve draft and forge gates. Serialize merges into each target, including when a response is uncertain. Before writing, retain the PR, authorized head, prepared target tip, and verdict or summary-check reference in the existing assignment or PR record.

   Run `node <mmw-mode-dir>/scripts/land-pr.mjs <owner/repo> <pr-number> <target> <prepared-tip> <authorized-head>`. If using native tools instead, re-read the PR and target tip immediately before requesting an immediate merge commit with the expected head SHA. Confirm the actual PR target, head, merge SHA, and the commit's two parents in target-tip, head order. Never squash, rebase-merge, auto-merge, or bypass forge protection. The forge checks the head in the write but cannot atomically pin the target tip. If an external update changes the actual merge, report the real commit and hold dependent work until its landing evidence is reconciled.

3. **Recover only unfinished landing work.** Follow [Post-merge progress](../references/post-merge-progress.md) from the confirmed merge commit. Advance the affected frontier while monitoring continues. Collect required terminal outcomes before declaring completion.

4. **Close out a project branch.** After all child PRs merge into `project/<slug>` and finish required post-merge work, follow [Project closeout](../references/project-closeout.md) once.

**Reply:** Report the verdict and verifier, confirmed merge, post-merge outcomes, and any required work that remains.
