# ADR 0024: Prepare exact landing and reconcile the merge

- **Status:** Accepted
- **Issue:** [multi-model-workflow#2016](https://github.com/chancheuklap/multi-model-workflow/issues/2016)

GitHub's [merge endpoint](https://docs.github.com/en/rest/pulls/pulls#merge-a-pull-request) compares the supplied PR head SHA. It accepts no expected target tip. Shipping serializes coordinator merges into the same target and reads the target tip immediately before writing. The read and write leave a race with an external writer. Shipping reads back the actual PR and merge parents, reports a discrepancy, and holds dependent delivery until its evidence is reconciled. A changed target alone does not spend verification.

The confirmed commit is the recovery point for issue Result, closure, and one post-merge watch. The issue and host execution record already own those facts. Required deployment outcomes gate the actions that depend on deployment. Worktree release requires positive, current host and Git evidence and is limited to the assignment's workspace.

[Shipping](../../mmwstack/skills/mmw-mode/playbooks/shipping.md) owns the procedure, superseding the earlier landing details in [ADR 0010](0010-unify-shipping-merge-ownership-and-watch-merge.md).
