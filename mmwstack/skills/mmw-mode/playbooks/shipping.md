### Shipping

**You own every merge into trunk and every post-merge deployment watch. Verify independently, merge with `--merge` only after authorization, watch all triggered GitHub Actions runs to completion, and close out project branches cleanly.**

1. **Verify the PR against its agreed scope.** For a `project/<slug>` summary PR, use the head SHA from the passing merge-result check in step 4. Repeat that check for any new head. Skip the per-PR verification below.

   Reuse an independent `PASS` or `PASS+NOTES` for the same head and acceptance criteria. After a rebase, reuse requires unchanged criteria and `git patch-id`, passing `scripts/check`, and fresh evidence for anything the new base affects, including matching formal checks on guarded state.

   In Autopilot-full, use the independent publication from the [PR owner handoff](autopilot-full.md#autopilot-full). For standalone Shipping, collect pending edits into one settled head and dispatch a fresh read-only `verifier` via [host-dispatch](../../host-dispatch/SKILL.md). Supply the [PR verifier method](../references/pr-verifier.md) and its inputs once. For a changed gate, include the original requirement and proposed change. Keep merge blocked until verification is complete and required check failures are resolved.

   As the recipient of a reported blocker or missing proof, [assess the finding](../references/assess-findings.md) before deciding a repair or what else must wait.

2. **Merge only the verified head.** An active Autopilot grant covers its child PRs. For standalone and summary PRs, wait for the operator's go in chat. You perform the merge, never squash.

   Run `gh pr merge <pr> --merge --match-head-commit <head-sha>` with the PR head verified in step 1. For the GitHub tool, use `merge_method: "merge"` and the same `expected_head_sha`. If the head changes, return to step 1 before retrying.

   Confirm the PR merged into the intended branch with `gh pr view <pr> --json state,mergedAt,baseRefName,mergeCommit`. Start step 3 immediately. Follow [to-tickets Update](../../to-tickets/SKILL.md#update) with the merge commit and verdict as proof. Run `scripts/worktree finish <repo>` for local worktrees.

3. **Watch GitHub Actions.** As soon as the merge is confirmed, start `<mmw-mode-dir>/scripts/watch-merge.mjs <owner/repo> <mergeCommit>` in the background. After a timeout or query error, resume watching the same commit. Before declaring completion, report every run's outcome or confirm none ran. Diagnose any failures.

4. **Close out a project branch.** Only after all child PRs have merged into `project/<slug>`, follow [Project closeout](../references/project-closeout.md) once.

**Reply:** Report each PR's verdict and verifier, confirmed merge commit and post-merge outcomes, including failure logs when applicable.
