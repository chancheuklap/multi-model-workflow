# Codex App

From the active Home Repo, run `scripts/sync-native-agents --host codex --check` before the first fresh launch and after model or profile changes. Confirm Codex registers `pr-owner`, `reader`, `advisor` and `comment-sicko`. Stop affected launches on drift, incompatible Home Repo and mmwstack versions or ambiguous configuration.

When the caller's prepared `spawn` includes the full message, use it directly after checking the model, effort and fresh context. For other fresh assignments, including nested work:

1. Run `scripts/codex-delegate prepare --role '<assignment>'`. Supply `--rules <path>` for an alternate model file. For `arena runners`, prepare `--seat 1` then `--seat 2`. Eval may specify the model under test and uses the configured GPT judge.
2. Check explicit model and effort against `list_agent_models` when available. If the model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run) without substitution. If all slots are occupied, [queue the assignment](#native-capacity).
3. Pass `spawn` unchanged to the native spawn tool. Leave omitted settings unset. Add a [brief](../SKILL.md#brief-rules) within `project_access` and label the assignment where supported.

Include `brief_reference` once when returned. Supply the method or rubric for a shared `reader`. Keep comment deletion in scope and give `advisor` no descendants.

Wait with `wait_agent`.

## Native capacity

- Count all running, waiting and reported descendants against capacity until the host confirms release. Follow native retention and close controls.
- Queue an eligible assignment when the host reports no slot. For unresolved capacity or writer ownership, apply [admission](admission.md) to the current native observations. Independent checks and nested work needed to complete active assignments take precedence over new root work. Preserve the prepared model and workspace and use native App children.
- If no child can release a needed slot, report the blocking assignments and preserve their checkpoints. Find a path that finishes or accepts an existing checkpoint before more launches. A waiting or pinned child retains its work.

At settlement, record the report and observe native state. Without close, stop supervising a settled child after collecting the result. Keep its slot occupied or unknown until the host confirms release or reports available capacity. Verify shutdown separately before replacing any writer.
