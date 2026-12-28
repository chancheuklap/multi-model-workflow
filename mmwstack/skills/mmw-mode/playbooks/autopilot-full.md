### Autopilot-full

**You own the queue and every merge into trunk. PR owners carry their PRs through independent verification. Each merge requires evidence from the independent PR verifier for the code that lands.**

Delegate all hands-on code changes and debugging for each queued ticket to the assigned `PR owner` rather than editing or debugging directly in this chat. For a standalone small edit, use the matching implementation playbook and work directly when that playbook permits it.

For a multi-PR spec, `trunk` is a dedicated `project/<slug>` branch created off the repository's integration branch before spawning PR owners; child PRs merge into `project/<slug>`, never directly into `dev` or `main`. For a standalone single-ticket run, `trunk` is the repository's integration branch.

1. **Honor the operator's gates and initialize `trunk`.** The grant covers only the queue's items, so items the operator names as theirs and PRs outside the queue stop at verified (`merge-ready` with a passing verdict). A request for a breakdown does not authorize execution. For a multi-PR spec, create and push `project/<slug>` from the integration branch first (`git push origin origin/<integration>:refs/heads/project/<slug>`), and use that branch as each PR owner's base. In a local Home Repo task, pass `--base project/<slug>` to `scripts/worktree start`.
2. **Find the ticket frontier.** Run the [read-only queue query](../references/ticket-frontier.md) over the authorized scope. Use the same query for one known ticket. On routine events act on changed actions and blockers. Reconcile the scope on pickup, changed authorization, or an evidence gap. Resolve disputed dependencies as coordinator.
3. **Admit the next eligible assignment.** Apply the admission rules in [host-dispatch](../../host-dispatch/SKILL.md#autopilot-admission) before any launch. For new code work, branch the isolated checkout directly from the freshly fetched assigned `trunk`. Route eligible read-only work to its configured assignment. If a review gate or merged upstream change added a requirement, update the ticket through [to-tickets](../../to-tickets/SKILL.md#update) before launch. Track the native ID and configured stuck-after runtime. Pass the assignment's routing envelope from [host-dispatch](../../host-dispatch/SKILL.md#brief-rules), authorized stopping point and temporary constraints. The [PR owner](../references/autopilot-owner.md) reads the original requirements and owns delivery through independent verification. On receiving the PR URL, exact pushed head and check record at `code-ready`, record Handoff via [to-tickets](../../to-tickets/SKILL.md#update) while delivery continues.
4. **Reconcile the verified handoff.** Use [Shipping](shipping.md) step 1 for independent evidence and readiness.
5. **Advance `trunk`.** Continue from [Shipping](shipping.md) step 2. Use the confirmed landing and post-merge progress to reconcile Result, release the owner, and admit unblocked dependents from updated `trunk`.
6. **Run the root supervision layer.** For a change that could loosen a gate, apply the independent proof and countersign requirements from [Merge preparation](../references/merge-preparation.md).

   During delegated work, follow the lifecycle rules in [host-dispatch](../../host-dispatch/SKILL.md#mission-scoped-lifecycle) at every depth. Use automatic updates from [ketchup](../../ketchup/SKILL.md#automatic-progress-updates) for material changes to PR state, verdicts, merges, countersigns, or parked follow-ups.

7. **Handle operator controls or close out the project.** On a correction, `Hold`, `Stop`, or an explicit safe pause, apply [execution controls](../../host-dispatch/references/execution-controls.md). For the root project run, enter or resume [Shipping](shipping.md) step 4 after the required child deliveries and post-merge work complete.

**Reply:** Use the step 6 update route. Link the affected PRs and include the reason for each countersign.
