### Shipping

**You own every merge into trunk and every post-merge deployment watch. Verify independently, merge with `--merge` only after authorization, watch all triggered GitHub Actions runs to completion, and close out project branches cleanly.**

1. **Verify the PR against its agreed scope.** For a `project/<slug>` summary PR, use the head SHA from the passing merge-result check in step 4. Repeat that check for any new head. Skip the per-PR verification below.

   Reuse an independent `PASS` or `PASS+NOTES` for the same head and acceptance criteria. After a rebase, reuse requires unchanged criteria and `git patch-id`, passing `scripts/check`, and fresh evidence for anything the new base affects, including matching formal checks on guarded state.

   For a new verdict, collect pending edits into one settled head. Dispatch a fresh read-only `PR verifier` via [host-dispatch](../../host-dispatch/SKILL.md) with the `verifier` role. Supply the PR, ticket, exact SHA, check record, prior verdict, evidence and the **verifier steps** below. For a changed gate, include the original requirement and the proposed change. Inspect the clean head matching `headRefOid`.

   As the recipient of a reported blocker or missing proof, [assess the finding](../references/assess-findings.md) before deciding a repair or what else must wait.

   **Verifier steps**

   1. Match the current acceptance criteria to the diff and evidence.
      - Before accepting a prior or current performance or eval result as proof, apply [principle-explain-the-number](../references/principles/explain-the-number.md).
      - When the verdict depends on a cross-file contract or a check the diff could bypass or weaken, apply [principle-read-before-you-conclude](../references/principles/read-before-you-conclude.md). Trace the original rule through the implementation, callers and checks. For a proposed gate relaxation, establish what remains protected and provide the proof the coordinator needs for countersignature.

      For a passing ancestor on this PR with the same base and criteria, inspect the changes since that SHA. Carry forward proof only where the behavior, dependencies, environment and checks still match. Recheck anything affected or uncertain. Start from the PR base when the prior evidence is missing or invalid.
   2. [Replay the selection](../../repo-checks/references/checks.md#independent-review) against the check record. Run `scripts/check` if evidence is missing or stale. For an extra test, identify the reproduction, new behavior or suspected selection miss it covers.
   3. If a plausible failure could produce the same signal as success, apply [principle-name-the-silent-failure](../references/principles/name-the-silent-failure.md) and use evidence that distinguishes the agreed result from that failure.

      For runtime changes (Tier 1), apply [principle-prove-it-works](../references/principles/prove-it-works.md). Exercise affected behavior parent against head with the project's `verify-<app>` ([verify-this](../../verify-this/SKILL.md) if none matches). Credit selected checks that already demonstrate the required scenario. Run every matching `formal-verify-*` for affected covered code or guarded state per the [verifier-side contract](../references/formal-verify-contract.md#verifier-side-contract). For docs, skills or config (Tier 2), audit the changed contract and its callers.
   4. Before reporting a blocker, [assess the finding](../references/assess-findings.md). Post the verdict on the PR for the exact head. Link any prior evidence used and distinguish it from fresh results.

   - **FAIL** when the change demonstrably violates an agreed requirement or introduces a regression. Identify the requirement or affected behavior and show the failure. Compare with the base when attribution is unclear.
   - **PASS+NOTES** when verification passes with nonblocking findings such as formats outside the agreed scope, optional improvements or unaffected pre-existing defects.
   - **PASS** when verification passes without findings.

   Incomplete verification is `not run`. For a missing report use [verification limits](../references/verification-limits.md) in Autopilot-full and [host-dispatch recovery](../../host-dispatch/SKILL.md#not-run) otherwise. Keep the merge blocked until verification is complete and required check failures are resolved.

2. **Merge only the verified head.** An active Autopilot grant covers its child PRs. For standalone and summary PRs, wait for the operator's go in chat. You perform the merge, never squash.

   Run `gh pr merge <pr> --merge --match-head-commit <head-sha>` with the PR head verified in step 1. For the GitHub tool, use `merge_method: "merge"` and the same `expected_head_sha`. If the head changes, return to step 1 before retrying.

   Confirm the PR merged into the intended branch with `gh pr view <pr> --json state,mergedAt,baseRefName,mergeCommit`. Start step 3 immediately. Follow [to-tickets Update](../../to-tickets/SKILL.md#update) with the merge commit and verdict as proof. Run `scripts/worktree finish <repo>` for local worktrees.

3. **Watch GitHub Actions.** As soon as the merge is confirmed, start `<mmw-mode-dir>/scripts/watch-merge.mjs <owner/repo> <mergeCommit>` in the background. After a timeout or query error, resume watching the same commit. Before declaring completion, report every run's outcome or confirm none ran. Diagnose any failures.

4. **Close out a project branch.** Only after all child PRs have merged into `project/<slug>`, follow [Project closeout](../references/project-closeout.md) once.

**Reply:** Report each PR's verdict and verifier, confirmed merge commit and post-merge outcomes, including failure logs when applicable.
