---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

Use this skill when your workflow assigns a delegate.

Start a fresh agent without parent turns for new assignments, queue items, independent reviews and verifications. This protects independent checks from self-review bias and anchoring. For implementation work, replace stuck or contaminated agents the same way. Pass the original brief and all later directives. For replacements include the prior report and branch.

Resume a healthy `session`-tier `PR owner` for coordinator-ordered fixes or rebases within scope. For reviewers, recover or clarify the original report only. For other roles, resume only for a bounded follow-up on the same retained assignment or to preserve costly state (uncommitted changes or a running process). Send only the delta. `Stop` and `Hold` are control messages, not resumes.

## Not run

Use `not run` for a failed, timed-out or missing read-only review, verification or grading report. On Codex this rule also covers every assignment that cannot start with its specified model and effort in a fresh context.

For a formal Autopilot Verify or project review axis, the invoking workflow decides recovery. For every other review or check, including Comment Sicko, recover the original result. Never replace or restart a check that began or might have begun. The writer fixes reported issues directly. For non-review work only, reconcile the previous attempt and retry once with a fresh agent using the same assignment and model settings. If the retry fails or is unavailable, report the unfinished assignment and reason, follow the caller's fallback and continue independent work. A missing report never counts as a pass or zero findings.

## Dispatch context

On hosts using the Home Repo, set it as the session root where supported to keep hooks, skills and roles active. Use absolute worktree paths.
Resolve each assignment once. Use only existing dispatch records. Verify host support for the assigned `local` or `cloud` environment. Keep it for replacements and nested work unless explicitly authorized to [transfer via pickup and admission](references/admission.md#reconcile-launch-and-writer-ownership).

For Eval, use a judge from a vendor other than yours unless the active host requires the configured GPT judge.

## Brief rules

- **Ticket-bound.** Pass the execution environment, ticket URL, existing PR URL if any, absolute worktree, branch, base branch, authorized scope, stopping point and temporary constraints once. Reuse fields already in the prepared message or start command. When the assigned command creates the workspace, pass that command and its assigned branch and base instead of guessing a path. The PR owner and verifier each read the original requirements. Keep requirements, file lists, acceptance criteria and decisions in the [ticket](../to-tickets/SKILL.md#update).
- **Ticketless.** Give the execution environment, goal, scope, evidence, expected result, completion condition, authorization and parent issue URL if any.
- **Decision rules.** Give fresh delegates the trigger and a usable reference. Resolve copied links from their source against the host's skill paths. For scoped coding, put the playbook condition and principle name alongside the work in the ticket or brief. The coding index supplies the links.
- **Independent review, verification or grading.** Supply only the finished artifact, its sources or baseline and the rubric or check. Omit the author's rationale and dead ends.

Share one read-only brief, ticket or skill for repeated procedures and boundaries. Restrict verification criteria to entitled roles.

Before dispatching concurrent writers that could change the same file, branch, key or object, apply [principle-separate-before-serializing-shared-state](../mmw-mode/references/principles/separate-before-serializing-shared-state.md).

The invoking workflow sets write scope and GitHub duties. Read-only delegates may inspect and test. Keep evidence and test writes in external scratch space or a disposable copy.

## Autopilot admission

Use a prepared launch from your caller when available. For a manual Autopilot launch, uncertain capacity or an unresolved launch, follow [admission](references/admission.md). Nested callers use the active host reference for their own launches. Other invoking workflows keep their own admission triggers.

## Mission-scoped lifecycle

An accepted assignment is exclusive until its delegate returns it, hands it off explicitly, or fails with confirmation. Record received facts and leave unfinished work uninspected. Start dependent steps after handoff. Send input only for a requested answer, explicit operator control or credible fault.

After dispatching an Autopilot-full batch or verifier, the coordinator's next action is the native wait. Only authorized, ready tickets already in the queue and independent of live assignments may join dispatch. Defer supervision, preparation and reads until an event requires a decision. On a progress-only wake, relay material changes as required and return to the native wait. Other workflows may pursue outcomes independent of live assignments and their pending results, using native waits and completion events otherwise.

The root prefers native events and reuses one mission wake for long runs where supported. Add a 30-minute liveness and pending-event check only if events fall short. Run the [wake entry check](references/execution-controls.md#wake-entry) before acting. Stay quiet if unchanged. Reopen instructions only if missing, changed or needed for an exception. Without unattended wake support, continue authorized work and disclose the limitation before handoff. Cancel the wake when delegation ends.

Each parent answers its direct children. On a reported host error or credible stall, act on the smallest relevant observation, such as build or assignment status. A missed signal past `stuck-after runtime` can justify that check. Elapsed time alone never justifies interruption. Preserve healthy assignments and those awaiting input or capacity. If attribution, conflicting evidence or applicability could change the result, [assess blockers and missing proof](../mmw-mode/references/assess-findings.md).

Track queued, running, waiting, reported and released assignments. Reporting does not release a slot. Apply each child's own lifecycle regardless of its parent's tier. Without a close control, follow the host reference at each milestone.

- `ephemeral` — Collect and preserve the one-shot report, then close.
- `gated` — Retain `advisor` agents and scoped implementation or fix workers for review and authorized follow-up in the same session. Close when the checkpoint settles.
- `session` — Retain `PR owner` agents and single-owner multi-phase `Feature` coders across turns. Close explicitly at mission end.

Use [execution controls](references/execution-controls.md) for corrections, `Hold`, `Stop` and safe pause. Never force-close a working, human-blocked or pinned delegate outside operator `Stop`, `Pause safely` or confirmed stuck-agent replacement.

For non-review assignments, after confirming a stall, reconcile the checkpoint and prior writes before replacement. Stop a stalled or contaminated writer and [confirm it can no longer write](references/admission.md#reconcile-launch-and-writer-ownership). Reconcile local changes, the remote head and outstanding operations before granting write access. Pass the verified checkpoint and predecessor state to the replacement.

## Host references

Read only the active host's reference. On Codex Cloud without a local path, use the packaged resource. If unavailable, follow [Not run](#not-run).

- [Codex App](references/native.md)
- [Codex Cloud with mmwstack-cloud](references/codex-cloud.md)
- [Antigravity (AGY)](references/agy.md)
- [Factory Droid, Claude Code and Cursor](references/droid.md)
