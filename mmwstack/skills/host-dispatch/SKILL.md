---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

Start a fresh subagent with no parent conversation turns so independent reviews and verifications avoid self-review bias and anchoring. Give new work, independent reviews/verifications, retries after a stuck or polluted session, and the next queue item to a fresh subagent with the original brief and every later directive. For replacements include the prior agent's report and branch. Resume an existing `session`-tier `PR owner` for bounded coordinator-ordered fix rounds or rebases unless it is stuck or polluted; otherwise resume only for a bounded follow-up on the same retained assignment or when the work needs state costly to move (uncommitted changes or a running process). On resume, send only the delta. A stop or hold order to a running agent is not reuse.
A read-only review, verification, or grading delegate that times out, fails, or returns no report is `not run`, never zero findings: retry once with a fresh subagent, and if it still fails or no fresh subagent is available, follow the invoking skill's fallback instead of counting a missing check as a pass. On Codex, pause the affected assignment instead if the selected model or effort cannot run per [Native dispatch](references/native.md#codex-app).
Keep each delegate's session root in the Home Repo workspace and pass target worktrees as absolute paths so hooks, skills, and role definitions stay active.
Verify that the chosen host route runs in the task's `local` or `cloud` execution environment, including for replacements and nested dispatch. Resolve each new assignment once. Record the host, local or cloud environment, parent, assignment, selected model entry, effective model and effort, project access, lifecycle, fixed instruction sources and task brief. Attach the native child identity on launch. Replacements and nested dispatch inherit the execution environment.

For Eval, use a judge from a vendor other than yours unless the active host requires the configured GPT judge.

## Brief rules

- **Ticket-bound brief (routing envelope only).** Keep requirements, acceptance criteria, upstream contracts, and post-gate decisions in the execution ticket (update it via [to-tickets](../to-tickets/SKILL.md#update) when decisions change; open a dedicated ticket via [to-tickets](../to-tickets/SKILL.md#open) for review repairs). Do not restate ticket specs, file lists, or static role-doc rules in the brief. Pass only dynamic authorization (including the stopping point) and ephemeral runtime fences (such as file ownership or fix-round failures); static role docs and routing pointers (`Execution environment`, `Ticket`, `Worktree`, `Branch`, `Base branch`, `PR`) are supplied automatically by `scripts/agy-delegate` on local AGY and passed per the active host reference on other hosts. Give the child the execution ticket URL, optional PR URL, absolute worktree, branch, base, task scope and stopping point once. The child reads the ticket and parent spec.
- **Ticketless brief.** Without a standalone execution ticket (ad-hoc research, `advisor`, `Arena`, playbook sub-slices), include goal, scope, evidence, expected behavior, completion condition, parent issue URL when present, and authorization.
- **Review, verification, and grading briefs.** Pass only the finished artifact, its upstream sources or baseline, and the explicit check or rubric; omit the author's persuasive narrative and intermediate dead ends.

Read-only assignments may inspect and test and keep evidence in external scratch space. Redirect test writes outside the project or use a disposable copy. The invoking workflow defines write scope and GitHub duties.

## Mission-scoped lifecycle

For long delegated work, attended or unattended, the root schedules one hourly audit wake until no delegated work is left. Reuse an existing audit. If the host cannot wake you, report it. At each tick check descendants against observable progress and their `stuck-after runtime`, answer pending input and reconcile active slots, writes and handoffs. Follow the invoking workflow’s supervision rules. Cancel pending audits on Stop.

Track work as queued, running, waiting, reported and released. A report is distinct from release.

- One-shot `ephemeral` delegates close after the parent collects the result. Preserve access to the report.
- Retained `gated` delegates (`advisor`, scoped implementation or fix workers) stay live for parent review or a bounded follow-up, reuse their live session on authorized resume, and close when their checkpoint settles.
- Long-lived `session` delegates (`PR owner`, multi-phase `Feature` single owner using a retained `coder`) stay live across parent turns and close explicitly at mission end.
- Nested `ephemeral` and `gated` children under a `session`-tier parent close under their own lifecycle rules without waiting for the parent to close.
- Never force-close a `working`, human-blocked, or pinned delegate outside operator `Stop`, `Pause safely`, or stuck-agent replacement.

For a correction, send it through the active host or relay from the parent when direct child input is unavailable. Identify each affected descendant, branch and result, confirm who received the correction, and reconcile writes and task records before accepting a result. Route durable policy changes to [correct](../correct/SKILL.md).

On confirmed stall or context contamination, stop the previous writer and confirm it cannot write, then reconcile its local changes, remote head and outstanding operations. Only then grant a fresh replacement write ownership. Include the verified checkpoint and predecessor state in the replacement brief.

## Host references

Read only your own host reference below and skip the others. Non-AGY hosts read the active host's section of `~/.agents/mmwstack-models.md` before spawning; AGY's `scripts/agy-delegate` resolves `## agy` automatically.

| Host | Reference |
| --- | --- |
| Antigravity (AGY) | [references/agy.md](references/agy.md) |
| Factory Droid | [references/droid.md](references/droid.md) |
| Codex, Claude Code, or Cursor | [references/native.md](references/native.md) |
