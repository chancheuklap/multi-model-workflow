### Autopilot-full

**You own the authorized queue and merges into trunk.** Assign each code ticket to a `PR owner` for implementation and debugging. Dispatch its independent verifier as a fresh sibling when the PR is ready. For a standalone small edit follow the matching implementation playbook.

1. **Set trunk and preserve the operator's gates.** A breakdown request grants no execution. Keep operator-reserved and out-of-queue PRs at verified readiness unless separately authorized. For a single ticket use the integration branch. For a multi-PR spec create and push `project/<slug>` from the integration branch before dispatch (`git push origin origin/<integration>:refs/heads/project/<slug>`). Target child PRs there.
2. **Admit work.** Apply the [host-dispatch lifecycle](../../host-dispatch/SKILL.md#mission-scoped-lifecycle) at every depth. Use [Autopilot operations](../references/autopilot-actions.md) to run `next` for the authorized queue. After each batch or verifier launch, enter the native wait.
3. **Verify.** [Receive the owner's delivery](../references/autopilot-actions.md#accept-owner-delivery) and dispatch the returned verifier. Follow the same handoff for missing receipts, failure and repair.
4. **Land.** Apply [Shipping](shipping.md) to the independent publication. Serialize merges per target. [Land and recover](../references/autopilot-actions.md#land-and-recover) within the current grant and dispatch any authorized dependents returned.
5. **Handle changes.** Require [independent proof and countersign](../references/merge-preparation.md) for gate relaxation. Use [automatic progress updates](../../ketchup/SKILL.md#automatic-progress-updates) for material changes to PRs, verdicts, merges, countersigns or parked follow-ups. Apply [execution controls](../../host-dispatch/references/execution-controls.md) on correction, Hold, Stop or safe pause.
6. **Close out the root project** through [Shipping](shipping.md) step 4 once required child deliveries and post-merge work settle.

**Reply:** Link affected PRs in material updates and include the reason for each countersign.
