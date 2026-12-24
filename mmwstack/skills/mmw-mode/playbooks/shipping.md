### Shipping

**You own every merge into trunk and every post-merge deployment watch. Verify independently, merge with `--merge` only after authorization, watch all triggered GitHub Actions runs to completion, and close out project branches cleanly.**

1. **Verify the PR against its agreed scope.** For a `project/<slug>` summary PR, use the head SHA from the passing merge-result check in step 4. Repeat that check for any new head. Skip the per-PR verification below.

   Reuse an independent `PASS` or `PASS+NOTES` if it covers the current acceptance criteria and head. After a rebase, reuse requires the same criteria, unchanged `git patch-id` and passing `scripts/check`. If the new base touched `covered code` or guarded state, rerun every matching `formal-verify-*` skill before reuse.

   Otherwise dispatch a fresh read-only `PR verifier` via [host-dispatch](../../host-dispatch/SKILL.md) with the `verifier` role in the task's execution environment. Supply the PR and ticket URLs, exact head SHA, workspace and verification tier. Use the author's worktree only when editing has stopped, `git status` is clean and `HEAD` matches `headRefOid`. Otherwise use a separate workspace at that revision.

   - **Tier 1 (runtime or product code, or `covered code`/guarded state):** rerun `scripts/check` and exercise the change as a user would with the project's `verify-<app>` ([verify-this](../../verify-this/SKILL.md) only if none matches), parent against head, alongside every matching `formal-verify-*` skill per the [verifier-side contract](../references/formal-verify-contract.md#verifier-side-contract).
   - **Tier 2 (docs, skills, config, or repos without a runtime app surface):** run independent `scripts/check` plus a diff and acceptance-criteria audit.

   The verifier checks the required evidence and posts the verdict with the reviewed SHA on the PR. Green CI and bot approvals cannot replace independent verification.

   - **FAIL** when the change demonstrably violates an agreed requirement or introduces a regression. Identify the requirement or affected behavior and show the failure. Compare with the base when attribution is unclear.
   - **PASS+NOTES** when verification passes with nonblocking findings such as formats outside the agreed scope, optional improvements or unaffected pre-existing defects.
   - **PASS** when verification passes without findings.

   Incomplete verification is `not run`. Follow [host-dispatch recovery](../../host-dispatch/SKILL.md#not-run) for a missing report. Keep the merge blocked until verification is complete and required check failures are resolved.

2. **Merge only the verified head.** An active Autopilot grant covers its child PRs. For standalone and summary PRs, wait for the operator's go in chat. You perform the merge, never squash.

   Run `gh pr merge <pr> --merge --match-head-commit <head-sha>` with the PR head verified in step 1. For the GitHub tool, use `merge_method: "merge"` and the same `expected_head_sha`. If the head changes, return to step 1 before retrying.

   Confirm the PR merged into the intended branch with `gh pr view <pr> --json state,mergedAt,baseRefName,mergeCommit`. Start step 3 immediately. Follow [to-tickets Update](../../to-tickets/SKILL.md#update) with the merge commit and verdict as proof. Run `scripts/worktree finish <repo>` for local worktrees.

3. **Watch GitHub Actions.** As soon as the merge is confirmed, start `<mmw-mode-dir>/scripts/watch-merge.mjs <owner/repo> <mergeCommit>` in the background. After a timeout or query error, resume watching the same commit. Before declaring completion, report every run's outcome or confirm none ran. Diagnose any failures.

4. **Close out a project branch.** Only after all child PRs of a spec or plan have merged into `project/<slug>`, follow [Project closeout](../references/project-closeout.md) once.

**Reply:** Report each PR's verdict and verifier, confirmed merge commit and post-merge outcomes, including failure logs when applicable.
