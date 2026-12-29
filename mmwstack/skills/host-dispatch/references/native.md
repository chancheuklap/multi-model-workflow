# Codex, Claude Code, and Cursor dispatch

On Claude Code and Cursor, read the active host's section in `~/.agents/mmwstack-models.md` or the supplied model rule file before spawning.

Keep the assignment, model entry and native agent type distinct.

## Codex App

From the active Home Repo, run `scripts/sync-native-agents --host codex --check` before the first fresh launch and after model or profile changes. Confirm Codex registers `pr-owner`, `reader`, `advisor` and `comment-sicko`. Stop affected launches on drift, incompatible Home Repo and mmwstack versions or ambiguous configuration.

Use a prepared `spawn` from [the Autopilot action command](../../mmw-mode/references/autopilot-actions.md) directly after checking the model and effort. For other fresh assignments, including nested work:

1. Run `scripts/codex-delegate prepare --role '<assignment>'`. Supply `--rules <path>` for an alternate model file. For `arena runners`, prepare `--seat 1` then `--seat 2`. Eval may specify the model under test and uses the configured GPT judge.
2. Check explicit model and effort against `list_agent_models` when available. If the model, effort or fresh context is unavailable, follow [Not run](../SKILL.md#not-run) without substitution. If all slots are occupied, [queue the assignment](#native-capacity).
3. Use the returned `spawn` fields unchanged with the native spawn tool and a [brief](../SKILL.md#brief-rules) within `project_access`. Leave omitted model settings unset. Label the activity with the assignment when supported.

Include `brief_reference` once when returned. Supply the method or rubric for a shared `reader`. Generated `pr-owner`, `advisor` and `comment-sicko` profiles include their instructions. Keep comment deletion in scope and give `advisor` no descendants.

Use `wait_agent` for the native wait on Codex App.

### Native capacity

- Track active and retained descendants across the assignment tree. Treat running, waiting and reported children as occupying capacity until the host confirms release. Capture one-shot results before closing settled children. Follow the host's retained-session and close controls.
- Queue an eligible assignment when the host reports no slot. For Autopilot-full, apply [admission](admission.md) to the current native observations. Independent checks and nested work needed to complete active assignments take precedence over new root work. Preserve the prepared model and workspace and use native App children.
- If no child can release a needed slot, report the blocking assignments and preserve their checkpoints. Find a path that finishes or accepts an existing checkpoint before more launches. A waiting or pinned child retains its work.

## Claude Code and Cursor

Use the [existing model entries](droid.md#existing-model-entries).

| Role | Dispatch target | Notes |
| --- | --- | --- |
| `advisor` and `comment-sicko` | Native `advisor` or `comment-sicko` | Pass the role's configured model and settings. |
| Playbook and general-purpose delegates (coders, readers, reviewers, runners, judges) | Fresh subagent | Pass the role or seat model and settings. |

Native role registration lives in `.claude/agents/` for Claude Code, or `.cursor/agents/` for Cursor. Give read-only assignments the shared project access boundary. On hosts without script auto-injection, prepend `Read <mmw-mode-dir>/references/autopilot-owner.md` and `Read <mmw-mode-dir>/references/principles-index.md` for `PR owner`, `Read <mmw-mode-dir>/references/principles-index.md` for scoped `coder`, and the dynamic routing fields (`Execution environment`, `Ticket URL`, `PR URL`, `Worktree`, `Branch`, `Base branch`) for ticket-bound assignments.
