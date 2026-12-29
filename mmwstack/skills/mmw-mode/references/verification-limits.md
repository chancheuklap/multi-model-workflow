# Autopilot-full verification limits

Before a formal Verify or project review axis, the assigning coordinator reconciles the original assignment, native dispatch record and independent publication. Use this method for dispatch, lost replies, pickup and merge preparation. Each check has one pass per original scope, including [Comment Sicko](../../no-comments/SKILL.md). Evidence readback, required repository checks on changed code and forge protections remain in force.

## Reconcile the original scope

Identify the original repository, assignment and agreed outcome from the existing records. Use the same identity after a new head, rebase, reopened PR, ticket split, owner change, context compaction, rollback or move between hosts. Keep the same allocation on transfer, and update only facts that changed. For a project repair, bind the original project, reviewed commit and consolidated finding set. For project review, bind each applicable Standards, Spec and Tests axis to the original project review and reviewed commit.

Read back the native assignment and any evidence published on the PR before interpreting a missing result. Confirm the exact revision, original criteria, identity of the responsible owner and independent verifier or reviewer, and direct publication. Never infer independence from the forge account or a marker alone. Preserve each FAIL and its evidence. An incomplete or unavailable record leaves the operation unresolved. Establish that the scope has no prior work before using an empty history or `--confirmed-new`. When old evidence remains outside the direct record, continue through the existing native Shipping handoff or hold unresolved. Free-form comments cannot allocate or restore attempts.

Use the existing dispatch or PR record to preserve the original scope and supply missing recovery facts. Preserve the repair allocation, launch intent, spent attempts and pause beside that record. On pickup, read and reconcile the current record before acting. The existing single-owner dispatch boundary must hold across that read and the launch reservation. Save the new attempt or retry with its launch identity before using the native tool. A lost response leaves that launch pending until reconciled.

## Decide from the saved facts

| Saved facts | Next action |
| --- | --- |
| Ordinary Verify or applicable axis has no attempt | Allocate the first launch after checking scope, readiness and dispatch eligibility. |
| A launch is pending, or a check has started and is still active | Reconcile the pending launch or wait for the active check. Count a check once its start is proven. |
| Native evidence proves the first launch did not start and can no longer start | Reserve and try one fresh launch of that same check with the configured role and model. |
| The retry cannot start, the start remains uncertain after reconciliation, or a started check cannot produce a result | Preserve the evidence and report `not run`. Pause and escalate the affected scope. A completed result found later can still be recovered from its original verifier. |
| The reviewer or verifier has a result to publish | Let that same agent publish the existing result. |
| A formal Verify passes with `PASS` or `PASS+NOTES` | Reuse the applicable independent evidence. If a head changes, apply [Shipping](../playbooks/shipping.md) to determine whether evidence carries. If evidence cannot support the current head, record an `invalidated-pass` pause and escalate. |
| Ordinary Verify fails | Preserve the original FAIL. [Assess the findings](assess-findings.md) and send all supported issues to the same PR owner together. |
| A project repair is assigned | Bind it to the existing review and findings. The review has already run. |
| The owner resolves the allocation | Preserve the original publication and the owner’s distinct resolution for the exact new head. Proceed to Shipping as `REPAIRED`. Never dispatch a verifier for the correction. |
| The owner cannot finish | Keep the blocker visible. Hold only that delivery and its dependents. |
| A project review axis has published its report | Reuse that axis report. The coordinator judges supported findings and authorizes any project repair under the original scope. |

A pause blocks automatic repair, verification and merge for that scope and advancement of its dependents. Continue independent siblings. Save the pause before notifying the coordinator, and use the stable pause identity to reconcile a missing receipt before attempting delivery. Record the original receipt in the assignment. Keep the pause until explicit operator direction changes the disposition. Recovering an existing publication leaves the pause and past outcomes intact.

## Run the decision helper

For decisions outside `receive` and `land`, [provide reconciled facts](verification-record.md) to `verification-limits.mjs`. Use the same decision table with native tools when the script is unavailable.
