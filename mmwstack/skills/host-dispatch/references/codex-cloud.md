# Codex Cloud dispatch

The coordinator and any child that delegates in Codex Cloud use the `mmwstack-cloud` plugin. Open peer skills by name in the native catalog. Resolve resources from the named skill through the host's skill resource interface when the plugin has no local path.

## Fresh assignments

For root Autopilot assignments use [the packaged Autopilot action command](../../mmw-mode/references/autopilot-actions.md) where available. When it returns `spawn`, validate those settings and dispatch at step 3. For other assignments or a resource-only host, use the steps below.

1. Use the Cloud Task repository. Give each concurrent `PR owner` its own linked worktree and branch. Queue additional owners when worktrees are unavailable. Give scoped writers independent worktrees except when the parent grants exclusive edits in its own worktree and waits for the result, as with [Comment Sicko](../../no-comments/SKILL.md). Keep build outputs per worktree and reusable dependency caches and shared services outside those directories. Let the project prepare missing dependencies. Build the [brief](../SKILL.md#brief-rules) with the absolute project path and intended revision. An independent `verifier` receives the finished PR and exact head SHA.
2. Run the plugin's self-contained script with Node 24. Use the packaged file if exposed locally. If the host exposes complete file contents through `skills.read` or an equivalent interface, copy the exact bytes of `scripts/prepare.mjs` from the `host-dispatch` skill to `<scratch>/skills/host-dispatch/scripts/prepare.mjs` and run the copy. Treat the scratch root as a resource layout. Resolve any missing peer files through their named skills before use. If exact script bytes or Node 24 are unavailable, report the missing prerequisite and follow [Not run](../SKILL.md#not-run). Use the full brief, excluding raw server credentials.

   ```sh
   node "<host-dispatch-dir>/scripts/prepare.mjs" --role '<assignment>' --task-name '<name>' --message="$brief"
   ```

   Pass `--seat 1` or `--seat 2` for `arena runners`. The helper combines the checked assignment instructions and project access rules with the brief in `spawn.message` and resolves the model from the packaged model rule. If preparation fails, follow [Not run](../SKILL.md#not-run).
3. Check explicit model and effort against `list_agent_models`. If the model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run). Pass the `spawn` object unchanged to `spawn_agent`. The object contains `task_name`, `message`, `fork_turns: "none"` and any explicit `model` and `reasoning_effort`.

Children follow the assignment instructions and the brief's scope within the stated project access. Claim host enforcement only when independent evidence confirms it. A child that delegates loads `host-dispatch` from the plugin catalog and follows the same Cloud route.

## Reports and follow-ups

- Use `wait_agent` to collect child events and `list_agents` when a decision needs native state. On a native capacity error, queue the assignment. For Autopilot-full, apply [admission](admission.md) on these observations. Reported completion alone leaves capacity unknown. On a fresh native completion or capacity event, let the host accept or reject the next eligible launch when no separate capacity probe exists.
- Use `send_message` for corrections or `Hold` and `Stop` on in-progress work. Use `followup_task` for a bounded follow-up on the same retained assignment after its turn ends. For a replacement or independent check, start a fresh assignment.
- Codex Cloud exposes no explicit close operation. At the assignment's settlement point, collect the report and observe the child state. When stopping or replacing a writer, confirm the old writer has stopped before granting a replacement write access. Report an unconfirmed stop as a blocker for that assignment.
