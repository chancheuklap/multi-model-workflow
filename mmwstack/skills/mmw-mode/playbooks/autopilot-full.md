### Autopilot-full

**You own the queue and every merge into trunk. Dispatch each PR owner and its fresh independent verifier as siblings. PR owners return when their PRs are ready. Each merge requires evidence from the independent PR verifier for the code that lands.**

Delegate all hands-on code changes and debugging for each queued ticket to the assigned `PR owner` rather than editing or debugging directly in this chat. For a standalone small edit, use the matching implementation playbook and work directly when that playbook permits it.

For a multi-PR spec, `trunk` is a dedicated `project/<slug>` branch created off the repository's integration branch before spawning PR owners; child PRs merge into `project/<slug>`, never directly into `dev` or `main`. For a standalone single-ticket run, `trunk` is the repository's integration branch.

On Codex App, run `"$HOME/.agents/scripts/sync-native-agents" --host codex --check` once per unchanged setup, then run the operations below as `node "$HOME/.agents/skills/mmw-mode/scripts/autopilot.mjs" <operation>`. On Cloud use the packaged `skills/mmw-mode/scripts/autopilot.mjs` with `--environment cloud`. Launch the returned `spawn` with its task name and model settings unchanged. If no spawn is prepared or the host reports capacity, use the [native boundary and recovery](../references/autopilot-actions.md#admit-work).

1. **Honor the operator's gates and initialize `trunk`.** The grant covers only the queue's items, so items the operator names as theirs and PRs outside the queue stop at verified (`merge-ready` with a passing verdict). A request for a breakdown does not authorize execution. For a multi-PR spec, create and push `project/<slug>` from the integration branch first (`git push origin origin/<integration>:refs/heads/project/<slug>`), and use that branch as each PR owner's base. In a local Home Repo task, pass `--base project/<slug>` to `scripts/worktree start`.
2. **Admit work.** Run `next <ticket-url> --base <trunk> --authorize` within the operator's grant. Pass multiple tickets for a batch and `--slots <available>` when native capacity is known. Launch the returned siblings. Reconcile more broadly on pickup, authorization changes or an evidence gap.
3. **Dispatch independent Verify.** Run the `ready` receipt's `receive` command with `--owner <native-sender> --authorize` and launch the returned sibling. Use [recovery](../references/autopilot-actions.md#accept-owner-delivery) for an early opening or missing receipt.
4. **Land a passing verdict.** With a passing publication and the current grant, run the returned `land` command with `--verifier <native-sender> --authorize`. Serialize merges into each target. Add `--queue <authorized-parent-url>` for eligible direct dependents and `--require-deployment <workflow-name>` or `--require-watch` when required. Report the confirmed delivery from the receipt. Apply [failure and repair](../references/autopilot-actions.md#accept-owner-delivery) to a failed verdict and [landing recovery](../references/autopilot-actions.md#land-and-recover) to unresolved decisions, watches or release.
5. **Run the root supervision layer.** For a change that could loosen a gate, apply the independent proof and countersign requirements from [Merge preparation](../references/merge-preparation.md).

   During delegated work, follow the lifecycle rules in [host-dispatch](../../host-dispatch/SKILL.md#mission-scoped-lifecycle) at every depth. Use automatic updates from [ketchup](../../ketchup/SKILL.md#automatic-progress-updates) for material changes to PR state, verdicts, merges, countersigns, or parked follow-ups.

6. **Handle operator controls or close out the project.** On a correction, `Hold`, `Stop`, or an explicit safe pause, apply [execution controls](../../host-dispatch/references/execution-controls.md). For the root project run, enter or resume [Shipping](shipping.md) step 4 after the required child deliveries and post-merge work complete.

**Reply:** Link affected PRs in material updates and include the reason for each countersign.
