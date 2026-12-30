# Codex Cloud dispatch

Coordinators and delegating children use this procedure. Use the Cloud Task repository. Give concurrent writers separate worktrees and branches. A scoped writer may edit in its parent's worktree if the parent grants exclusive edits and waits, as with Comment Sicko. Queue additional owners when worktrees are unavailable. Keep build outputs per worktree and reusable caches and shared services outside them.

Use the caller's prepared `spawn` when available. Otherwise prepare the [brief](../SKILL.md#brief-rules) with the absolute project path and revision. A verifier receives the finished PR and exact head SHA. Exclude raw server credentials.

```sh
node "<host-dispatch-dir>/scripts/prepare.mjs" --role '<assignment>' --task-name '<name>' --message="$brief"
```

Use the packaged script and Node 24. If only skill resources are exposed, follow [resource-only setup](codex-cloud-resources.md). Pass `--seat 1` or `--seat 2` for Arena runners. If preparation fails or `list_agent_models` shows the specified model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run). Pass the prepared `spawn` unchanged to `spawn_agent`. Claim host enforcement of project access only when independently confirmed.

Use `wait_agent` for child events and `list_agents` when a decision needs native state. Queue assignments after a native capacity error. For uncertain capacity use [admission](admission.md). Collect the report at settlement and observe the child state. Cloud exposes no close operation. Keep capacity unknown until native evidence, and confirm writer shutdown separately before replacement.

Use `send_message` for corrections, Hold and Stop on in-progress work. Use `followup_task` for a bounded follow-up on the same retained assignment after its turn ends.
