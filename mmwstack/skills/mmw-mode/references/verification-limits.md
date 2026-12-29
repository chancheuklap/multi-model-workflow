# Autopilot-full verification limits

Before a formal Verify or project review axis, the assigning coordinator reconciles the original assignment, native dispatch record and independent publication. Use this method for dispatch, lost replies, pickup and merge preparation. Development checks, Comment Sicko, evidence readback and merge-result checks are outside these limits.

## Reconcile the original scope

Keep the original repository, assignment and agreed outcome across revisions, rebases, reopened PRs, splits, owner changes, compaction, rollback and host transfers. Bind project repairs to the reviewed commit and consolidated findings, and each applicable [review axis](../../code-review/SKILL.md) to its original project review and commit.

Reconcile the native assignment and direct publication against the original criteria and exact revision. A shared forge account cannot establish independence. Preserve each FAIL and its evidence. Missing records remain unresolved. Use empty history only after establishing no prior work.

One coordinator owns reconciliation through reservation. Preserve launch identities, spent attempts, repair allocation and pause in the existing dispatch or PR record. Record intent before native launch. Reconcile a lost response before retrying. Update only changed facts on pickup or transfer.

## Decide from the saved facts

Use the [decision helper](#run-the-decision-helper) for reconciled records. If unavailable, follow this fallback with native tools.

- After confirming eligibility and readiness, reserve the first launch. Reconcile pending launches and wait for live ones. Count actual starts. Retry once with a fresh agent on the same role and model only after native proof that the first launch never started and cannot start.
- If the retry cannot start, the start remains uncertain after reconciliation or the agent cannot finish, preserve proof, pause and escalate as `not run`. Recover completed results from the original agent only.
- Reuse a published review axis or a current PASS or PASS+NOTES. On a changed head, apply [Shipping](../playbooks/shipping.md). Pause and escalate as `invalidated-pass` if the evidence no longer applies.
- For the first ordinary FAIL, [assess the findings](assess-findings.md) before allocating one consolidated repair. A project repair already has its allocation. Verify the completed repair once with a fresh verifier against the original findings and criteria. A further FAIL pauses delivery.

A pause holds repair, Verify, merge and dependent work until explicit operator direction, even after a recovered publication. Continue independent siblings. Save the pause before escalation. Send the failed criterion, revision, evidence, repair, remaining issue and checkpoint. Retain the receipt and reconcile any missing receipt by pause identity before resending.

## Run the decision helper

Send `{ scope, revision, record }` on stdin to [verification-limits.mjs](../scripts/verification-limits.mjs). Supply the current head as `revision` and the saved original scope as `record.scope`.

- `scope` contains `repository` (canonical `owner/repo`), original `assignment` (for example, the issue URL), `outcome` (the agreed outcome), `criteria` (the reference identifying the original criteria) and `kind`. Use `verify`, `project-repair` or `review-axis`. The latter two also require `project` (the original reviewed project identity) and `reviewedRevision`. A project repair requires `findings` (stable references for the original findings). A review axis requires `axis` (`Standards`, `Spec` or `Tests`).
- `record.checks` is a list of attempts in order, each represented by its list of one or two launches. Use `[]` only for a confirmed new scope with no launches. Each launch has `id`, `owner`, `revision` and `state`. Use `pending` for reserved or submitted launches with an unresolved start, `never-started` for proof the launch never started and cannot still start, `started` for a live check, `publication-ready` for an existing result the same agent can publish, `published` for a directly published result, `unknown-start` for an unresolved start after reconciliation, and `interrupted` for a confirmed start with an unresolved completion. Each state except `pending` requires an `evidence` reference to its native or published proof. The four known-start states require `verifier`, the native assignment identity. For `published`, supply `outcome`: `PASS`, `PASS+NOTES`, `FAIL`, or `reviewed` for a review axis report.
- `record.repair` is the single allocation with `id` and `owner`. At completion add `revision` and `evidence`. If the head changes before the repair check can start, reconcile the repair proof under the same allocation.
- `record.pause` carries `outcome`, `revision` and `evidence` for an existing pause. Keep `pause.id` from the decision when recording or sending it. After delivering the escalation, supply `record.escalationEvidence` from the coordinator receipt. A pause survives an update to a launch's status.
- `record.carriedVerdict` is optional. Supply `revision`, `verdictEvidence` (the original publication reference) and `evidence` (the coordinator's record of accepted reuse) only after the Shipping reuse conditions pass for the exact revision.

Follow `next` within the grant. Reserve only on `launch` or `retry-launch`. For `reconcile-launch`, `wait`, `publish-existing` or `finish-repair`, continue the existing assignment. For `repair` assess the failure before allocation. For `reconcile-passed-revision` or `use-verdict`, apply [Shipping](../playbooks/shipping.md) to the applicable evidence. For `use-review`, judge the saved report. On `escalate` save and deliver the pause once. On `paused` keep the receipt. If `recoverPublication` is present, let the same verifier publish without lifting the pause.

On a nonzero exit reconcile scope and history before acting.
