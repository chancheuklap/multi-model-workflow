---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

Start a fresh agent without parent turns for new assignments, queue items, independent reviews and verifications. This protects independent checks from self-review bias and anchoring. Replace stuck or contaminated agents the same way. Pass the original brief and all later directives. For replacements include the prior report and branch.

Resume a healthy `session`-tier `PR owner` for coordinator-ordered fixes or rebases within scope. Otherwise resume only for a bounded follow-up on the same retained assignment or to preserve costly state (uncommitted changes or a running process). Send only the delta. `Stop` and `Hold` are control messages, not resumes.

## Not run

Use `not run` for a failed, timed-out or missing read-only review, verification or grading report. On Codex this rule also covers every assignment that cannot start with its specified model and effort in a fresh context.

For a formal Autopilot Verify or project review axis, [verification limits](../mmw-mode/references/verification-limits.md) decide recovery. Otherwise retry once with a fresh agent using the same assignment and model settings. If the retry fails or is unavailable, report the unfinished assignment and reason, follow the caller's fallback and continue independent work. A missing report never counts as a pass or zero findings.

## Dispatch context

On hosts that use the Home Repo and accept a session root, keep each delegate rooted in the Home Repo workspace so hooks, skills, and role definitions stay active. Pass target worktrees as absolute paths.
Resolve each assignment once. Verify that the host supports the task's `local` or `cloud` environment and keep it for replacements and nested work. An explicitly authorized [handoff across environments](references/admission.md#reconcile-identity-before-launch) follows pickup and admission. Use only existing dispatch records.

For Eval, use a judge from a vendor other than yours unless the active host requires the configured GPT judge.

## Brief rules

- **Ticket-bound.** Pass the execution environment, ticket URL, existing PR URL if any, absolute worktree, branch, base branch, authorized scope, stopping point and temporary constraints once. The PR owner and verifier each read the [original requirements](../mmw-mode/references/original-requirements.md). Keep requirements, file lists, acceptance criteria and decisions in the [ticket](../to-tickets/SKILL.md#update). [Open a separate ticket](../to-tickets/SKILL.md#open) for review repairs.
- **Ticketless.** Give the execution environment, goal, scope, evidence, expected result, completion condition, authorization and parent issue URL if any.
- **Scoped coding.** When a playbook specifies a decision rule for the coder, put the task-specific condition and principle name with the relevant work in the ticket or ticketless brief. The coding index supplies the full links.
- **Independent review, verification or grading.** Supply only the finished artifact, its sources or baseline and the rubric or check. Omit the author's rationale and dead ends.

When passing a decision rule into a fresh brief, include its trigger and a reference the delegate can open. Resolve copied links from their source file using the active host's skill paths.

For delegates repeating the same procedure, share one read-only brief, ticket or skill with their method and boundaries. Give verification criteria only to the roles entitled to see them.

Before dispatching concurrent writers that could change the same file, branch, key or object, apply [principle-separate-before-serializing-shared-state](../mmw-mode/references/principles/separate-before-serializing-shared-state.md).

Read-only assignments may inspect and test and keep evidence in external scratch space. Redirect test writes outside the project or use a disposable copy. The invoking workflow defines write scope and GitHub duties.

## Autopilot admission

The Autopilot coordinator uses [Prepare the next Autopilot action](../mmw-mode/references/autopilot-actions.md) for root assignments and delivery. Nested callers use [admission](references/admission.md) and the active host reference for their own launches. Other invoking workflows keep their own admission triggers.

## Mission-scoped lifecycle

An accepted assignment is exclusive until its delegate returns it, hands it off explicitly, or fails with confirmation. Record received facts and leave unfinished work uninspected. Start dependent steps after handoff. Send input only for a requested answer, explicit operator control or credible fault.

After dispatching an Autopilot-full batch or verifier, the coordinator's next action is the native wait. Only authorized, ready tickets already in the queue and independent of live assignments may join dispatch. Defer supervision, preparation and reads until an event requires a decision. On a progress-only wake, relay material changes as required and return to the native wait. Other workflows may pursue outcomes independent of live assignments and their pending results, using native waits and completion events otherwise.

The root reuses one mission wake for long runs where supported. Prefer native events and add a 30-minute liveness and pending-event check only when events are insufficient. Apply the [wake entry check](references/execution-controls.md#wake-entry) before acting. An unchanged wake ends quietly. Reopen instructions only when missing, changed or needed for an exception. If no wake can keep the run going unattended, continue work allowed by the invoking workflow and disclose the limitation before handoff. Cancel the wake when delegated work ends.

Each immediate parent answers its child's request and acts on a reported host error or credible sign of a stall. Use the smallest relevant observation, such as the active build's state or the affected assignment's native status. A missed progress signal beyond the configured `stuck-after runtime` can justify a targeted check. A healthy build, pending input, or capacity wait keeps the assignment in place. Time alone never permits interruption. After confirming a stall, reconcile the checkpoint and prior writes before replacement. On a reported blocker or missing required proof, [assess the finding](../mmw-mode/references/assess-findings.md).

Track work as queued, running, waiting, reported and released. A report is distinct from release. If the host lacks a close control, follow its reference at each lifecycle milestone.

- One-shot `ephemeral` delegates close after the parent collects the result. Preserve access to the report.
- Retained `gated` delegates (`advisor`, scoped implementation or fix workers) stay live for parent review or a bounded follow-up, reuse their live session on authorized resume, and close when their checkpoint settles.
- Long-lived `session` delegates (`PR owner`, multi-phase `Feature` single owner using a retained `coder`) stay live across parent turns and close explicitly at mission end.
- Nested `ephemeral` and `gated` children under a `session`-tier parent close under their own lifecycle rules without waiting for the parent to close.
- Never force-close a `working`, human-blocked, or pinned delegate outside operator `Stop`, `Pause safely`, or stuck-agent replacement.

For corrections, `Hold`, `Stop`, and safe pause, use [execution controls](references/execution-controls.md).

Stop a stalled or contaminated writer and confirm it can no longer write. Reconcile local changes, the remote head and outstanding operations before granting write access. Pass the verified checkpoint and predecessor state to the replacement.

## Host references

Read only your host reference. On Codex Cloud, open the reference from this skill's packaged resources if the plugin has no local path. If the Cloud reference is unavailable, follow [Not run](#not-run). Codex App and AGY resolve model settings through their Home Repo commands. On Claude Code, Cursor and Factory Droid, read the active host's section of `~/.agents/mmwstack-models.md` before spawning.

| Host | Reference |
| --- | --- |
| Antigravity (AGY) | [references/agy.md](references/agy.md) |
| Factory Droid | [references/droid.md](references/droid.md) |
| Codex App (local), Claude Code, or Cursor | [references/native.md](references/native.md) |
| Codex Cloud with the `mmwstack-cloud` plugin | [references/codex-cloud.md](references/codex-cloud.md) |
