# Codex Cloud dispatch

Use this route in Codex Cloud with the operator-configured Home Repo checkout. The main chat and any child that delegates run `scripts/sync-native-agents --host codex --check` from that checkout before their first fresh launch. The check verifies consistency of the Home Repo's dispatch files. If it finds drift, hold affected launches until the checkout is consistent.

## Fresh assignments

1. Give each concurrent `PR owner` a separate cloud workspace and branch. Queue additional PR owners when independent cloud workspaces are unavailable. Give scoped writers their own project checkout or worktree and branch in the assigned cloud workspace. Build the [brief](../SKILL.md#brief-rules) with the absolute project path and intended revision. An independent `verifier` receives the finished PR and exact head SHA.
2. From the Home Repo, run `scripts/codex-delegate prepare --role '<assignment>' --cloud --task-name '<name>' --message="$brief"` with the full brief as `--message`. Pass `--rules <path>` for an alternate model file and `--seat 1` or `--seat 2` for the `arena runners` assignment. The helper includes the assignment instructions, Home Repo path and project access expectation in `spawn.message`.
3. Check explicit model and effort against `list_agent_models`. If the model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run). Pass the `spawn` object unchanged to `spawn_agent`. The object contains `task_name`, `message`, `fork_turns: "none"` and any explicit `model` and `reasoning_effort`.

Children follow the assignment instructions and the brief's scope within the stated project access. A child that delegates uses the same Cloud route and Home Repo.

## Reports and follow-ups

- Use `list_agents` and `wait_agent` to track children and collect results. On a native capacity error, queue the assignment. As capacity becomes available, prioritize pending nested work and independent checks needed to finish active assignments. Distinguish a submitted report from confirmed host release.
- Use `send_message` for corrections or `Hold` and `Stop` on in-progress work. Use `followup_task` for a bounded follow-up on the same retained assignment after its turn ends. For a replacement or independent check, start a fresh assignment.
- Codex Cloud exposes no explicit close operation. At the assignment's settlement point, collect the report and observe the child state. When stopping or replacing a writer, confirm the old writer has stopped before granting a replacement write access. Report an unconfirmed stop as a blocker for that assignment.
