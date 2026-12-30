---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

Use this skill when your workflow assigns a delegate. Read only the [active host's reference](#host-references). The invoking workflow grants the scope, including write and GitHub duties.

## Brief rules

- **Fresh assignment.** Start without parent turns. Prepare the named role in the assigned execution environment and use its configured model and effort. Where supported, start from the Home Repo for its hooks, skills and roles. For Eval, use a judge from a different vendor unless the host requires the configured GPT judge.
- **Ticket-bound.** Give the execution environment, ticket URL, existing PR URL if any, absolute worktree, branch, base, scope, stopping point and temporary constraints. Reuse fields already in the prepared message or start command. When the assigned command creates the workspace, pass that command and its assigned branch and base instead of guessing a path. Keep requirements and acceptance criteria in the ticket.
- **Ticketless.** Give the execution environment, goal, scope, evidence, expected result, completion condition, authorization and parent issue URL if any.
- **Decision rules.** Give fresh delegates the trigger and a usable reference. Resolve copied links from their source against the host's skill paths. For scoped coding, put the playbook condition and principle name alongside the work in the ticket or brief. The coding index supplies the links.
- **Independent checks.** Give the finished artifact, original sources or baseline, and rubric. Leave out the author's rationale and dead ends. Keep test and evidence writes in scratch or a disposable copy. Share repeated instructions through a read-only brief, ticket or skill.

Before dispatching concurrent writers that could change the same file, branch, key or object, apply [principle-separate-before-serializing-shared-state](../mmw-mode/references/principles/separate-before-serializing-shared-state.md).

## Mission-scoped lifecycle

Use a prepared launch from your caller when available. For a manual Autopilot launch, uncertain capacity or an unresolved launch, follow [admission](references/admission.md). Use existing assignment records.

An accepted assignment stays exclusive until returned, explicitly handed off or confirmed failed. Leave unfinished work with its delegate. Each parent handles its direct children's requests and credible faults. Send input for a requested answer, operator control or credible fault. A missed signal past the [stuck-after runtime](../../docs/glossary/unattended-runs/GLOSSARY.md#authority-and-supervision) can justify a narrow status check.

Use native events and waits for pending results. Continue ready work independent of live assignments within the invoking workflow's grant. If native events are insufficient, the root reuses one mission wake with a 30-minute liveness and pending-event check. Apply [wake entry](references/execution-controls.md#wake-entry), stay quiet if unchanged and cancel the wake when delegation ends. If unattended wakes are unavailable, continue authorized work and disclose the limitation on handoff.

Collect the result and observe native release separately. Apply each child's lifecycle independently.

- `ephemeral` — preserve the one-shot report, then close.
- `gated` — retain advisors and scoped writers through their checkpoint and authorized follow-up, then close.
- `session` — retain PR owners and single-owner multi-phase Feature coders across turns and close at mission end.

If the host lacks close, follow its settlement procedure. Preserve working, human-blocked and pinned children. Use [execution controls](references/execution-controls.md) for corrections, Hold, Stop and safe pause.

## Resume or replace

Resume a healthy PR owner for scoped changes or rebase ordered by the coordinator. For other roles, resume only for a bounded follow-up on their retained assignment or to preserve costly state. Review follow-up is limited to recovering or clarifying the original report. Send only the delta. Stop and Hold are controls.

For a confirmed stalled or contaminated writer, stop the affected writer through native controls and [reconcile writer ownership](references/admission.md#reconcile-launch-and-writer-ownership) before replacement. Keep the environment and pass the original brief, later directives, prior report, branch and verified checkpoint to a fresh agent. Elapsed time alone cannot authorize replacement.

## Not run

Report `not run` for a failed, timed-out or missing independent read-only check. On Codex, apply the same result to any assignment that cannot start with its exact model, effort and fresh context. Recover an existing report. Leave formal Autopilot Verify or project review recovery to its coordinator. For other checks, including Comment Sicko, keep the original attempt if it began or may have begun. The writer fixes reported issues.

For a failed non-review assignment, reconcile the previous attempt and retry once with a fresh agent and the same assignment and settings. If that fails or is unavailable, give the caller the reason and unfinished work, apply its fallback and proceed with independent work. A missing report never counts as a pass.

## Host references

- [Codex App](references/native.md)
- [Codex Cloud with mmwstack-cloud](references/codex-cloud.md)
- [Antigravity (AGY)](references/agy.md)
- [Factory Droid, Claude Code and Cursor](references/droid.md)
