# Codex, Claude Code, and Cursor dispatch

Read the active host's section in `~/.agents/mmwstack-models.md` (or the supplied model rule file) before spawning.

Keep the assignment, model entry and native agent type distinct.

## Codex App

Native role registration lives in `.codex/agents/` for Codex.

From the active Home Repo, run `scripts/sync-native-agents --host codex --check` before the session's first fresh launch and after relevant model rule or role source changes. Confirm the active host registers `pr-owner` and `reader` alongside `advisor` and `comment-sicko`. Stop affected launches on drift or an ambiguous legacy assignment. Use matching Home Repo and mmwstack versions before granting write ownership.

| Assignment | Native agent type | Model entry | Fixed instructions |
| --- | --- | --- | --- |
| `coder` | `worker` | `coder` | Add one pointer to the [principles index](../../mmw-mode/references/principles-index.md) in the brief. |
| `PR owner` | `pr-owner` | `PR owner` | Included in generated profile. |
| `reader` | `reader` | `reader` | Project read-only. |
| `judgment and prose` | `reader` | `judgment and prose` | Project read-only. |
| `comment-sicko` | `comment-sicko` | `judgment and prose` | Included in generated profile. Allow scoped comment deletion. |
| `advisor` | `advisor` | `advisor` | Included in generated profile. |
| `verifier` | `reader` | `verifier` | Project read-only. |
| `code review` | `reader` | `code review` | Project read-only. |
| `arena runners` | `worker` | `arena runners`, seats 1 and 2 in order | Use the invoking Arena or Eval brief. Eval may name the model under test. |
| `arena judge` | `reader` | `arena judge` | Project read-only. Eval uses the configured GPT judge. |

Check the selected model and reasoning effort against `list_agent_models` where the host exposes it. For ticket-bound work pass the [routing envelope](../SKILL.md#brief-rules) in the brief. Use the native spawn tool with `fork_turns="none"`, the resolved agent type, exact model and reasoning effort, and the task brief. Use the assignment name in the activity label when the host exposes one. The generated `pr-owner` already contains the owner instructions and principles index. The generated `advisor` and `comment-sicko` already contain their methods. The generated `reader` carries only the common project read-only instruction. Pass the invoking skill's method or rubric in the brief as needed. The `advisor` has no descendants.

Use the same route from nested sessions. If the selected model or effort is unavailable, or the host cannot honor it in a fresh context, pause that assignment, tell the operator which model and effort failed, and ask for a decision. Continue unaffected work. Keep the assignment pending even when the invoking skill has a shortcut for a missing report.

### Native capacity

- Track active and retained descendants across the assignment tree. Treat running, waiting and reported children as occupying capacity until the host confirms release. Capture one-shot results before closing settled children. Follow the host's retained-session and close controls.
- Queue an eligible assignment when the host reports no slot. Give pending nested work and independent checks needed to complete active assignments priority over new root work. If admitting another root would consume headroom needed by active assignments, defer it. Drain eligible work in priority order on native completion or confirmed release. Preserve the same model, route and worktree throughout. Use only native App children.
- If no child can release a needed slot, report the blocking assignments and preserve their checkpoints. Find a path that finishes or accepts an existing checkpoint before more launches. A waiting or pinned child retains its work.
- When reporting capacity, distinguish peak concurrent active children, retained slots, maximum descendant depth (root at zero), queued assignments and confirmed releases. Record terminal outcomes and orphaned children. The local proof targets are 32 concurrent children excluding root and depth six. Treat lower observed limits and unrun cases as open evidence.

## Claude Code and Cursor

Use the [existing model entries](droid.md#existing-model-entries).

| Role | Dispatch target | Notes |
| --- | --- | --- |
| `advisor` and `comment-sicko` | Native `advisor` or `comment-sicko` | Pass the role's configured model and settings. |
| Playbook and general-purpose delegates (coders, readers, reviewers, runners, judges) | Fresh subagent | Pass the role or seat model and settings. |

Native role registration lives in `.claude/agents/` for Claude Code, or `.cursor/agents/` for Cursor. Give read-only assignments the shared project access boundary. On hosts without script auto-injection, prepend `Read <mmw-mode-dir>/references/autopilot-owner.md` and `Read <mmw-mode-dir>/references/principles-index.md` for `PR owner`, `Read <mmw-mode-dir>/references/principles-index.md` for scoped `coder`, and the dynamic routing fields (`Execution environment`, `Ticket URL`, `PR URL`, `Worktree`, `Branch`, `Base branch`) for ticket-bound assignments.
