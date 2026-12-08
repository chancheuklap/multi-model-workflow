---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

Start a fresh subagent by default per [principle-fresh-eyes-beat-self-review](../mmw-mode/references/principles/fresh-eyes-beat-self-review.md). Give new work, fix rounds, follow-ups, retries, and the next queue item to a fresh subagent with the original brief, every later directive, and the prior agent's report and branch. Resume an existing subagent only when the work needs state costly to move (uncommitted changes or a running process). A stop or hold order to a running agent is not reuse.
Begin every brief with `Read <path>/worker.md before anything else.`, using the absolute path to the [worker.md](../mmw-mode/worker.md) directory in the receiving workspace, and keep the delegate's session root in the parent's workspace (the Home Repo checkout in Home Repo workflows) so owner instructions, hooks, skills, and role definitions stay active.
Verify that the chosen host route runs in the task's `local` or `cloud` execution environment, including for replacements and nested dispatch.

## Mission-scoped lifecycle

- One-shot `ephemeral` delegates close automatically on completion.
- Retained `gated` delegates (`advisor`, scoped implementation or fix workers) stay live for parent review or a bounded follow-up, reuse their live session on authorized resume, and close when their checkpoint settles.
- Long-lived `session` delegates (`PR owner`, multi-phase `Feature` single owner) stay live across parent turns and close explicitly at mission end.
- Nested `ephemeral` and `gated` children under a `session`-tier parent close under their own lifecycle rules without waiting for the parent to close.
- Never force-close a `working`, human-blocked, or pinned delegate outside `Pause safely` or stuck-agent replacement.

## Host references

Look up the named role's model and settings in the active host's section of `~/.agents/mmwstack-models.md` (or the supplied model rule file), then read only your own host reference below and skip the others.

| Host | Reference |
| --- | --- |
| Antigravity (AGY) | [references/agy.md](references/agy.md) |
| Factory Droid | [references/droid.md](references/droid.md) |
| Codex, Claude Code, or Cursor | [references/native.md](references/native.md) |
