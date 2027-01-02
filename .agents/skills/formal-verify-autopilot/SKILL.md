---
name: formal-verify-autopilot
description: "Check Autopilot-full's retained writer, verification allowance, pause, and landing authority across recovery. Use when changing covered decisions or their persisted Handoff, PR receipts, or native launch facts."
---

# Formal verification of Autopilot-full recovery

Use alongside [verify-autopilot-full](../verify-autopilot-full/SKILL.md) when changing the covered code or guarded state below. An extra recovery launch can create competing writers or spend a verification opportunity twice. A stale verdict or an uncertain merge can authorize an unverified or repeated landing.

## Run

Run from a disposable project checkout with Node 24 and the Home Repo's `worktree scratch`. The checker performs no live GitHub or native host operations. It explores distinct states by increasing trace length and checks each production decision against the independently tracked grant, actual starts, direct publications, and merge writes.

```sh
"$HOME/.agents/scripts/worktree" scratch   node .agents/skills/formal-verify-autopilot/check.mjs
```

A passing run prints a JSON result, bounds, explored states and transitions, and witnesses for both scopes. A failure prints the shortest explored counterexample for the violated assertion. Inspect the event trace and replay against the production caller before attributing a failure to the code. Keep the command, bound, assumption values, counterexample, and result in the PR evidence.

Use `--journey <proof-directory>` to compare existing [delivery and recovery evidence](../verify-autopilot-full/features/recover-delivery.md) with the model's successful path. Confirm the archived revision still represents the covered path. The comparison reads the first failed landing call and repeat of that same command, Git merge parents, direct publication, saved Result, and watch. Follow verify-autopilot-full to regenerate correspondence evidence if the path changed.

## Coverage record

| Covered code and guarded state | Property |
| --- | --- |
| [Autopilot coordinator operations](../../../mmwstack/skills/mmw-mode/scripts/autopilot.mjs) `next`, [admission](../../../mmwstack/skills/host-dispatch/scripts/admission.mjs) `planAdmission`, and [delivery records](../../../mmwstack/skills/mmw-mode/scripts/delivery-github.mjs) `issueRecord` and `saveIssueRecord` | A pending writer claim survives a lost response even before a remote branch exists. A repeat wake or incomplete Handoff cannot assign another writer. Mutations require a current grant. |
| `next`, `receive`, and `land` | A fresh issue read blocks admission when `execution-paused` arrives after the frontier read. `receive` and `land` make no delivery writes while the linked issue is paused, even with a current grant and stale `ready-for-agent`. The model applies the pause before receipt or landing and tests both independent publication and owner resolution. |
| `delivery` at `receive` and `land` | A coordinator using a different execution environment from the recorded owner cannot reserve a verifier, record a verdict or merge. The model probes a Cloud call against a local assignment before merge. It assumes any authorized transfer has reconciled the assignment first. |
| `receive`, `history`, `confirmPublication`, and delivery record functions `comments` and `note` | One ordinary Verify ends with a published verdict. A FAIL allocates one repair. A project review has already spent the check for its findings. Neither repair opens another Verify. Repeated, missing, or reordered receipts cannot reset the allowance. |
| [Verification decision](../../../mmwstack/skills/mmw-mode/scripts/verification-limits.mjs) `verificationDecision` | An owner identity cannot supply its own independent verification. Native-confirmed interruption spends the actual start, even with no verdict. Unresolved start after reconciliation also pauses. A native non-start spends no check and can permit one retry. Recovering a saved escalation is an observation. |
| `land` through its prepared-merge subprocess boundary | A current PASS, PASS+NOTES or explicitly resolved owner repair permits landing. A bare changed head cannot authorize a write. A repair retains its original publication and distinct resolution. A known pending merge requires explicit non-merge confirmation before another write. Recovering a confirmed merge is an observation. |
| `land` and `saveIssueRecord` at closure | The saved closure removes transient labels and retains the issue type and repository labels. A lost closure response is reconciled against the saved Result, state and labels. |

**Sync commit:** `7dbaaad22ed062758aa747c40ef48c0cbc5d80ca`. This is the settled baseline for the guarded decisions. Keep it unchanged inside the PR. After landing, advance it only after checking that the coverage record still describes the settled code.

## Bounds and assumptions

- One assignment in each run, with either ordinary or allocated project-repair scope. At most two settled heads, one repair, one ordinary verification opportunity or zero project-repair opportunities, one proven no-start retry per opportunity, and 15 events per trace. Equal states share the same future events. A separate admission probe starts before the first PR exists.
- The coordinator serializes commands and obtains the current grant before invoking them. Stop removes that grant. The native host supplies distinct verified identities, truthful actual starts and non-start receipts, and an isolated writer and verifier workspace. A returned reservation is only an intent. The model counts a start on a separate native event, even when completion is interrupted. The CLI keeps pending launches blocked. The portable decision helper checks confirmed native interruption and unresolved start after reconciliation.
- The forge preserves acknowledged records and returns complete ordered pages or a detectable read failure. The checker also withholds a reservation while retaining its publication to exercise visible partial history. Total loss or undetectable truncation of authoritative records is outside the bound. A write response can be lost after the forge persists it. Re-reading a publication, pause, or merge counts separately from a new write.
- Readiness and the target tip are fixed except for the modeled head change. Issue pause and release happen between coordinator calls. The separate admission probe also models the latest issue read disagreeing with an older frontier response. Concurrent external edits during a command's read/write window are outside the bound.
- Coordinator landing requests use the real production gate with a simulated merge executor. The existing journey exercises real Git commit parents and the actual landing subprocess against a disposable forge. Live GitHub policy, atomic target-tip matching, clean-rebase carry, native launch and release, external notification delivery, and concurrent coordinators are outside this check.
- The journey also observes a read-only status lookup after a confirmed merge and before the missing Result is restored. Native release, portable evidence and named workflow identity need their own evidence outside this bounded model. Standalone issue holds are exercised separately by the direct-delivery tests before reservation, publication receipt and landing. The project repair starts after the review has allocated the repair. The checker models the owner resolution as an explicit event after readiness and tests its landing and recovery. The direct-delivery tests exercise the writer command that produces the resolution. Project review dispatch and closeout routing belong to [project closeout](../../../mmwstack/skills/mmw-mode/playbooks/shipping.md#project-review). Use its own evidence for those steps.

## Change the check

Update the harness and coverage record for moved or newly guarded code. Change a property only with an approved change to the original promise. Prove the updated check fails on a broken production variant in a scratch copy, then rerun the unmodified candidate.

For the failure-retention probe, temporarily change `receive` in `autopilot.mjs` just after the writer identity check. Read the saved comments, find the verifier key from a `verdict-received` row with a FAIL outcome, and omit rows for that key from the recovered comments. Keep the rest of the code intact. The check must show that a recovered first FAIL wrongly grants another verifier reservation. For another changed property, break the matching guard and require a counterexample naming the unauthorized action or incorrect count. Keep proof outside scratch. Follow `maintain-formal-verification-skill` for drift discovered outside the current PR.

For the issue pause probe, temporarily omit `execution-paused` from the issue passed to `authorized` in `land`. The check must show a valid publication allowing a landing call through while the linked issue remains paused. Restore the production variant and rerun the check under the same bound.
