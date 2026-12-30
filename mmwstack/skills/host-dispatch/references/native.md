# Codex App

From the active Home Repo, run `scripts/sync-native-agents --host codex --check` before the first fresh launch and after model or profile changes. Confirm Codex registers `pr-owner`, `reader`, `advisor` and `comment-sicko`. Stop affected launches on drift, incompatible Home Repo and mmwstack versions or ambiguous configuration.

A prepared `spawn` with its message needs only the model and effort check. Otherwise run `scripts/codex-delegate prepare --role '<assignment>'` and add the [brief](../SKILL.md#brief-rules) in the message within `project_access`. Include `brief_reference` once when returned. Use `--help` for alternate rules or Arena seats. Eval may specify the model under test. Supply the method for a shared reader, keep comment deletion in scope and give advisors no descendants.

Check explicit model and effort against `list_agent_models` when available. If the model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run). Pass the prepared settings through unchanged, leaving omitted settings unset.

## Native capacity

Use `wait_agent` for completion events. At settlement, record the report and observe native state. Use the native close control when available and eligible. Without close, stop supervising a settled child after collecting the result. Keep its slot occupied or unknown until the host confirms release or reports available capacity. Verify shutdown separately before replacing any writer.

Queue an eligible assignment if the host reports no slot. For an unresolved capacity or writer claim use [admission](admission.md). Keep the prepared model and workspace and use native App children.
