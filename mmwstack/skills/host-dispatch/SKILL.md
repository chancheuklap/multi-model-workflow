---
name: host-dispatch
description: "Dispatch, resume, and close subagents on the active host. Internal skill for mmw-mode and delegating skills."
---

# Host dispatch

The invoking workflow names the assignment and owns the result. Read only the active host reference before launching, including for nested assignments.

| Host | Reference |
| --- | --- |
| Antigravity (AGY) | [AGY dispatch](references/agy.md) |
| Factory Droid | [Droid dispatch](references/droid.md) |
| Codex, Claude Code, or Cursor | [Native dispatch](references/native.md) |

Resolve each new assignment once. Record the host, local or cloud environment, parent, assignment, selected model entry, effective model and effort, project access, lifecycle, fixed instruction sources and task brief. Attach the native child identity on launch. Keep the session rooted in Home Repo and pass the absolute target worktree separately. Replacements and nested dispatch inherit the execution environment.

## Brief rules

- **Ticket-bound.** Pass the execution ticket URL, optional PR URL, absolute worktree, branch, base branch, dynamic authorization, scope fence and stopping point. The child reads the ticket and parent spec for requirements. Let the host adapter insert any supplied fields and fixed instructions once. Keep dynamic inputs separate from fixed role instructions.
- **Ticketless.** Pass goal, scope, evidence, expected result, stopping point, authorization and parent issue URL when present.
- **Independent assessment.** Pass the finished artifact, its sources or baseline and the check or rubric. Exclude the author's rationale and intermediate dead ends. A failed, timed-out or missing report is `not run`. Retry once with a fresh child, then follow the invoking skill's fallback. The Codex model and effort exception in [Native dispatch](references/native.md#codex-app) takes precedence over that fallback.

Read-only assignments may inspect and test and keep evidence in external scratch space. Redirect test writes outside the project or use a disposable copy. The invoking workflow defines write scope and GitHub duties.

## Mission-scoped lifecycle

Start a fresh child with no parent conversation turns for each new assignment and independent retry. Track work as queued, running, waiting, reported and released. A report is distinct from release.

- `ephemeral` children release after the parent reads the result. Preserve access to the report.
- `gated` children stay available for a bounded follow-up until the parent accepts or discards the checkpoint.
- `session` children stay through the mission. Retain the `PR owner` through landing and through bounded repairs or rebases. A tightly coupled multi-phase `coder` can also use a `session` lifecycle.
- Apply the child's own lifecycle to nested work. Close settled children at their own checkpoint. Leave healthy, input-blocked and pinned work alone outside operator Stop or Pause safely.

Resume a retained child for the same assignment when its lifecycle calls for a follow-up or when state is costly to transfer. Send the delta. For a correction, send it through the active host or relay from the parent when direct child input is unavailable. Identify each affected descendant, branch and result, confirm who received the correction, and reconcile writes and task records before accepting a result. Route durable policy changes to [correct](../correct/SKILL.md).

On confirmed stall or context contamination, stop the previous writer and confirm it cannot write, then reconcile its local changes, remote head and outstanding operations. Only then grant a fresh replacement write ownership. Give the replacement the current brief, corrections, predecessor state, branch and verified checkpoint.
