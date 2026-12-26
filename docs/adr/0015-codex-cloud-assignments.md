---
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1984
---

# Use the task message for Codex Cloud role instructions

In the 2026-12-26 hosted trial, the coordinator and its child could both submit a task name, message, history choice, model and reasoning effort. Neither had a native agent type selector. The completed child accepted a follow-up. The service did not return the effective model and effort for the children.

Keep the assignment model in [ADR 0014](0014-separate-assignments-from-native-agents.md). In an explicitly paired workspace, the Home Repo adapter prepares the role instructions with the caller's brief. [Host dispatch](../../mmwstack/skills/host-dispatch/references/codex-cloud.md) owns the native launch and follow-up procedure. The project retains its own rules. Standalone users need no private checkout.

Separate [role instructions from permission enforcement](https://learn.chatgpt.com/docs/agent-configuration/subagents#approvals-and-sandbox-controls). The hosted trial did not establish independent write restrictions or capacity release on completion.
