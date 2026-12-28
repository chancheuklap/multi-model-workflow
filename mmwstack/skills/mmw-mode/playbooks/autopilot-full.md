### Autopilot-full

**You own the queue and every merge into trunk. Dispatch each PR owner and its fresh independent verifier as siblings. PR owners return when their PRs are ready. Each merge requires evidence from the independent PR verifier for the code that lands.**

Delegate all hands-on code changes and debugging for each queued ticket to the assigned `PR owner` rather than editing or debugging directly in this chat. For a standalone small edit, use the matching implementation playbook and work directly when that playbook permits it.

For a multi-PR spec, `trunk` is a dedicated `project/<slug>` branch created off the repository's integration branch before spawning PR owners; child PRs merge into `project/<slug>`, never directly into `dev` or `main`. For a standalone single-ticket run, `trunk` is the repository's integration branch.

1. **Honor the operator's gates and initialize `trunk`.** The grant covers only the queue's items, so items the operator names as theirs and PRs outside the queue stop at verified (`merge-ready` with a passing verdict). A request for a breakdown does not authorize execution. For a multi-PR spec, create and push `project/<slug>` from the integration branch first (`git push origin origin/<integration>:refs/heads/project/<slug>`), and use that branch as each PR owner's base. In a local Home Repo task, pass `--base project/<slug>` to `scripts/worktree start`.
2. **Admit work.** Use [Autopilot next](../references/autopilot-actions.md#admit-work) for the authorized ticket or batch. Launch the returned native siblings. On an ordinary event revisit the affected work. Reconcile more broadly on pickup, authorization changes or an evidence gap.
3. **Dispatch independent Verify.** Use [Autopilot receive](../references/autopilot-actions.md#accept-owner-delivery) on a ready owner return, or on an early opening with outstanding work. Launch the returned fresh verifier from this coordinator. Resume the writer for an authorized repair, rebase or required change.
4. **Reconcile the independent verdict.** Use [Shipping](shipping.md) step 1 to match the direct publication to its native identity, settled head and readiness receipts. When a finding could change the next action, [assess it](../references/assess-findings.md) and apply [verification limits](../references/verification-limits.md). Continue unrelated work when a scope pauses.
5. **Advance `trunk`.** Continue from [Shipping](shipping.md) step 2. Use the confirmed landing and post-merge progress to reconcile Result, release the owner, and admit unblocked dependents from updated `trunk`.
6. **Run the root supervision layer.** For a change that could loosen a gate, apply the independent proof and countersign requirements from [Merge preparation](../references/merge-preparation.md).

   During delegated work, follow the lifecycle rules in [host-dispatch](../../host-dispatch/SKILL.md#mission-scoped-lifecycle) at every depth. Use automatic updates from [ketchup](../../ketchup/SKILL.md#automatic-progress-updates) for material changes to PR state, verdicts, merges, countersigns, or parked follow-ups.

7. **Handle operator controls or close out the project.** On a correction, `Hold`, `Stop`, or an explicit safe pause, apply [execution controls](../../host-dispatch/references/execution-controls.md). For the root project run, enter or resume [Shipping](shipping.md) step 4 after the required child deliveries and post-merge work complete.

**Reply:** Use the step 6 update route. Link the affected PRs and include the reason for each countersign.
