# Codex Cloud dispatch

Coordinators and delegating children use this same procedure.

## Fresh assignments

Use the caller's prepared `spawn` when available. When it includes the full message, validate those settings and dispatch at step 3. For other assignments or a resource-only host, use the steps below.

1. Use the Cloud Task repository. Give each concurrent `PR owner` its own linked worktree and branch. Queue additional owners when worktrees are unavailable. Give scoped writers independent worktrees except when the parent grants exclusive edits in its own worktree and waits for the result, as with [Comment Sicko](../../no-comments/SKILL.md). Keep build outputs per worktree and reusable dependency caches and shared services outside those directories. Let the project prepare missing dependencies. Build the [brief](../SKILL.md#brief-rules) with the absolute project path and intended revision. An independent `verifier` receives the finished PR and exact head SHA.
2. Run the plugin's self-contained script with Node 24. Use the packaged file if exposed locally. If only skill resources are exposed, follow [resource-only setup](codex-cloud-resources.md). Use the full brief, excluding raw server credentials.

   ```sh
   node "<host-dispatch-dir>/scripts/prepare.mjs" --role '<assignment>' --task-name '<name>' --message="$brief"
   ```

   Pass `--seat 1` or `--seat 2` for `arena runners`. If preparation fails, follow [Not run](../SKILL.md#not-run).
3. Check explicit model and effort against `list_agent_models`. If the model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run). Pass the `spawn` object unchanged to `spawn_agent`.

Children follow the assignment instructions and the brief's scope within the stated project access. Claim host enforcement only when independent evidence confirms it.

## Reports and follow-ups

- Use `wait_agent` to collect child events and `list_agents` when a decision needs native state. On a native capacity error, queue the assignment. For uncertain capacity, apply [admission](admission.md) on these observations. Reported completion alone leaves capacity unknown. On a fresh native completion or capacity event, let the host accept or reject the next eligible launch when no separate capacity probe exists.
- Use `send_message` for corrections or `Hold` and `Stop` on in-progress work. Use `followup_task` for a bounded follow-up on the same retained assignment after its turn ends. For a replacement or independent check, start a fresh assignment.
- Codex Cloud exposes no explicit close operation. At the assignment's settlement point, collect the report and observe the child state. When stopping or replacing a writer, confirm the old writer has stopped before granting a replacement write access. Report an unconfirmed stop as a blocker for that assignment.
