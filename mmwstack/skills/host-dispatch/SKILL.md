---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

Start a fresh subagent by default so independent reviews and verifications avoid self-review bias and anchoring. Give new work, independent reviews/verifications, retries after a stuck or polluted session, and the next queue item to a fresh subagent with the original brief, every later directive, and the prior agent's report and branch. Resume an existing `session`-tier `PR owner` for bounded coordinator-ordered fix rounds or rebases unless it is stuck or polluted; otherwise resume only when the work needs state costly to move (uncommitted changes or a running process). A stop or hold order to a running agent is not reuse.
A read-only review, verification, or grading delegate that times out, fails, or returns no report is `not run`, never zero findings: retry once, and if it still fails or no fresh subagent is available, follow the invoking skill's fallback instead of counting a missing check as a pass.
Keep each delegate's session root in the Home Repo workspace and pass target worktrees as absolute paths so hooks, skills, and role definitions stay active.
Verify that the chosen host route runs in the task's `local` or `cloud` execution environment, including for replacements and nested dispatch.

## Brief rules

- **Ticket-bound brief (routing envelope only).** Keep requirements, acceptance criteria, upstream contracts, and post-gate decisions in the execution ticket (update it via [to-tickets](../to-tickets/SKILL.md#update) when decisions change; open a dedicated ticket via [to-tickets](../to-tickets/SKILL.md#open) for review repairs). Do not restate ticket specs, file lists, or static role-doc rules in the brief. Pass only dynamic authorization and ephemeral runtime fences (such as file ownership or fix-round failures); static role docs and routing pointers (`Execution environment`, `Ticket`, `Worktree`, `Branch`, `Base branch`, `PR`) are supplied automatically by `scripts/agy-delegate` on local AGY and passed per the active host reference on other hosts.
- **Ticketless brief.** Without a standalone execution ticket (ad-hoc research, `advisor`, `Arena`, playbook sub-slices), include goal, scope, expected behavior, completion condition, parent issue URL, and authorization.
- **Review, verification, and grading briefs.** Pass only the finished artifact, its upstream sources or baseline, and the explicit check or rubric; omit the author's persuasive narrative and intermediate dead ends.

## Mission-scoped lifecycle

- One-shot `ephemeral` delegates close automatically on completion.
- Retained `gated` delegates (`advisor`, scoped implementation or fix workers) stay live for parent review or a bounded follow-up, reuse their live session on authorized resume, and close when their checkpoint settles.
- Long-lived `session` delegates (`PR owner`, multi-phase `Feature` single owner) stay live across parent turns and close explicitly at mission end.
- Nested `ephemeral` and `gated` children under a `session`-tier parent close under their own lifecycle rules without waiting for the parent to close.
- Never force-close a `working`, human-blocked, or pinned delegate outside operator `Stop`, `Pause safely`, or stuck-agent replacement.

## Host references

Read only your own host reference below and skip the others. Non-AGY hosts read the active host's section of `~/.agents/mmwstack-models.md` before spawning; AGY's `scripts/agy-delegate` resolves `## agy` automatically.

| Host | Reference |
| --- | --- |
| Antigravity (AGY) | [references/agy.md](references/agy.md) |
| Factory Droid | [references/droid.md](references/droid.md) |
| Codex, Claude Code, or Cursor | [references/native.md](references/native.md) |
