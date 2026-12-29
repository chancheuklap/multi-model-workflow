# Execution controls

The coordinator applies operator controls to the authorized scope. Each parent relays the applicable control to its direct children, gathers their dispositions and reports unresolved state upstream. Preserve existing assignment identities.

- **Correction.** Relay the changed requirement and its scope through the responsible parent. Mark affected results and evidence as superseded for further decisions in the existing assignment or handoff record. Preserve the original publications and spent opportunities. Before accepting a replacement result, confirm each affected recipient received and applied the correction. Check its reported revision or evidence against the correction. Superseded evidence cannot authorize landing. For a durable policy change, use [correct](../../correct/SKILL.md).
- **Hold.** Freeze admissions and task writes immediately, including those from queued events. Retain assignments and collect their zero-write acknowledgments and pending operations. Follow the latest explicit operator disposition. Keep the affected work frozen if receipt or write disposition is uncertain.
- **Stop.** Freeze admissions and task writes and cancel queued work and execution wakes. End the affected assignment tree through native stop or close controls. Confirm terminal states and cancelled or already-fired wakes. If shutdown is uncertain, retain the claim and report the unresolved writer.
- **Pause safely.** Use [Pause safely](../../mmw-mode/playbooks/pause-safely.md) to preserve work at an atomic boundary. For release from Hold, resume after pause, or a change of environment, use [Session pickup](../../mmw-mode/playbooks/session-pickup.md).

## Wake entry

A wake is an observation, never authorization. Match it to the current mission, execution environment, registered wake and latest operator disposition in existing chat or dispatch records. Ignore obsolete, duplicate, stopped, held or paused wakes. For ambiguous or missing facts, reconcile read-only before acting. Recheck the grant and disposition before launching or writing. Only the current coordinator restores a missing wake on pickup, after confirming the old wake cannot run.
