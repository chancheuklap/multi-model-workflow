### Autopilot-full

**You own the queue and every merge into trunk. Dispatch one PR owner and one independent verifier as siblings for each ordinary code ticket. The owner runs Comment Sicko once on settled source changes. After a failure, the same owner fixes the findings and returns the resolution directly to you for Shipping.**

Delegate all hands-on code changes and debugging for each queued ticket to the assigned `PR owner` rather than editing or debugging directly in this chat. For a standalone small edit, use the matching implementation playbook and work directly when that playbook permits it.

Before dispatch, read the [host-dispatch lifecycle](../../host-dispatch/SKILL.md#mission-scoped-lifecycle) and apply it at every depth.

1. **Honor the operator's gates and initialize `trunk`.** The grant covers only the queue's items, so items the operator names as theirs and PRs outside the queue stop at `merge-ready` with the verdict and any owner resolution. A request for a breakdown does not authorize execution. For a standalone single-ticket run, `trunk` is the repository's integration branch. For a multi-PR spec, create and push `project/<slug>` from the integration branch first (`git push origin origin/<integration>:refs/heads/project/<slug>`), and use that branch as `trunk` and each PR owner's base. Child PRs merge into `project/<slug>`, never directly into `dev` or `main`. In a local Home Repo task, pass `--base project/<slug>` to `scripts/worktree start`.
2. **[Admit work](../references/autopilot-actions.md).** Reconcile more broadly on pickup, authorization changes or an evidence gap.
3. **Dispatch independent Verify once per ordinary delivery.** [Accept owner delivery](../references/autopilot-actions.md#accept-owner-delivery) and launch the returned sibling only for the initial review. On FAIL, resume the same owner for one consolidated fix. Take the resolution directly to Shipping.
4. **Land a passing or repaired delivery.** At the merge decision, apply [Shipping](shipping.md). On confirmed delivery, take any returned authorized dependent action.
5. **Handle gate changes and material updates.** For a change that could loosen a gate, apply the independent proof and countersign requirements from [Merge preparation](../references/merge-preparation.md). Use automatic updates from [ketchup](../../ketchup/SKILL.md#automatic-progress-updates) for material changes to PR state, verdicts, merges, countersigns, or parked follow-ups.
6. **Handle operator controls or close out the project.** On a correction, `Hold`, `Stop`, or an explicit safe pause, apply [execution controls](../../host-dispatch/references/execution-controls.md). For the root project run, enter or resume [Shipping](shipping.md) step 4 after the required child deliveries and post-merge work complete.

**Reply:** Link affected PRs in material updates and include the reason for each countersign.
