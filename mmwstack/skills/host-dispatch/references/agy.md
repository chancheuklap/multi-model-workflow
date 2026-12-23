# Antigravity (AGY) dispatch

Do not restate auto-injected role files (`autopilot-owner.md`, `principles-index.md`, `agents/advisor.md`, `agents/comment-sicko.md`) or routing fields (`Execution environment`, `Worktree`, `Branch`, `Base branch`, `Ticket`, `PR`) in the brief; `scripts/agy-delegate` and `scripts/agy-delegate prepare` assemble both automatically. Use isolated subagents or `scripts/agy-delegate` (not `swarm`), and never pass `--agent` to `agy`.

## AGY Desktop App native dispatch (preferred when available)

Use native `invoke_subagent` when running in AGY Desktop App (`HC_TERMINAL_ID` unset) and your `invoke_subagent` `Model` enum exposes explicit Gemini models (for example `Gemini Neon (High)`):

```sh
~/.agents/scripts/agy-delegate prepare --role coder --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
```

- When `prepare` returns `dispatch_mode: "native"`, call `invoke_subagent(TypeName="self", Model=<native_model>, Role=<role_title>, Prompt=<prompt>)`. The prompt embeds `- Hook role: <hook_role>` in `## Dispatch context` so `PreToolUse` enforces role tool boundaries automatically. On quota/capacity errors, fall back through `fallback_native_models`.
- For `ephemeral` roles (`verifier`, `code review`, `reader`, `comment-sicko`, `arena runners`, `arena judge`), terminate with `manage_subagents(Action="kill", ConversationIds=[id])` once their report arrives.
- For `gated` (`feature`, `bug-fix`, `refactoring`, `perf-issue`, `hillclimb`, `advisor`) and `session` (`coder`) roles, leave the subagent idle in the Subagents panel, inspect live/idle children with `manage_subagents(Action="list")`, send bounded follow-ups with `send_message(Recipient=<id>, Message=...)`, and kill explicitly at checkpoint or mission end.
- When `prepare` returns `dispatch_mode: "cli"` (such as `# app-dispatch: cli` in `mmwstack-models.md` or `MMW_AGY_APP_DISPATCH=cli`), or when `invoke_subagent` only exposes coarse tiers (such as a Claude main conversation), use **Local CLI / Herdr dispatch** below.

## Local CLI / Herdr dispatch

Use `~/.agents/scripts/agy-delegate --role <role>` inside Herdr CLI sessions (`HC_TERMINAL_ID` set), when `prepare` returns `dispatch_mode: "cli"`, or when the main session does not expose explicit Gemini models (run `~/.agents/scripts/agy-delegate --help` for full flags):

```sh
~/.agents/scripts/agy-delegate --role coder --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
~/.agents/scripts/agy-delegate --resume <conversation_id> --prompt "<follow-up>"
~/.agents/scripts/agy-delegate close <terminal-or-conversation-id>   # or --all-mine | --force
```

- Launch independent calls as concurrent background shell tasks without polling.
- To upgrade a coder's model, keep `--role coder` and pass `--model` or `--effort` rather than switching `--role` away from `session` lifecycle routing.

## Cloud or no-CLI fallback

When `agy` is unavailable, call `invoke_subagent(TypeName="self")`, prepend `Read <path> and follow it in full.` for any static role file (`agents/<role>.md`, `autopilot-owner.md`, or `principles-index.md`) plus read-only boundaries when applicable and dynamic routing fields (`Execution environment`, `Ticket URL`, `PR URL`, `Worktree`, `Base branch`), select the exact Gemini model matching `## agy` in `mmwstack-models.md` when `invoke_subagent` exposes explicit Gemini models (otherwise use the closest tier `pro`, `flash`, `flash_lite`, `inherit`), and record the fallback in your report.

Read [agy-lifecycle.md](agy-lifecycle.md) only when debugging Herdr failures, lock or `Stop` hook sweep behavior, live-terminal `--resume` reuse, or `--force` close.
