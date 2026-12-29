# Antigravity (AGY) dispatch

Do not restate auto-injected role files (`autopilot-owner.md`, `principles-index.md`, `agents/advisor.md`, `agents/comment-sicko.md`) or routing fields (`Execution environment`, `Worktree`, `Branch`, `Base branch`, `Ticket`, `PR`) in the brief; `scripts/agy-delegate` and `scripts/agy-delegate prepare` assemble both automatically. Use isolated subagents or `scripts/agy-delegate` (not `swarm`), and never pass `--agent` to `agy`. Use `--role 'PR owner'` for full delivery or `--role coder` for scoped coding, with `--assignment-version 2` for either fresh assignment. If the installed adapter or model rule rejects the assignment generation, stop affected launches until the paired versions match.

For Autopilot, if the assigned worktree is missing, run the owner's emitted `start` once to prepare it, then pass that exact worktree to the adapter and add `--workspace <path>` to the owner's start line.

Allow `comment-sicko` to delete comments directly in its assigned scope.

## AGY Desktop App native dispatch (preferred when available)

Use native `invoke_subagent` when running in AGY Desktop App (`HC_TERMINAL_ID` unset) and your `invoke_subagent` `Model` enum exposes explicit Gemini models (for example `Gemini Neon (High)`):

```sh
~/.agents/scripts/agy-delegate prepare --role 'PR owner' --assignment-version 2 --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
```

- When `prepare` returns `dispatch_mode: "native"`, call `invoke_subagent(TypeName="self", Model=<native_model>, Role=<role_title>, Prompt=<prompt>)`. For roles with a hook marker, the prompt embeds `- Hook role: <hook_role>` in `## Dispatch context` so `PreToolUse` checks project access. Keep the prepared dispatch metadata intact. On quota/capacity errors, fall back through `fallback_native_models`. For Arena and Eval select the ordered seat with `--seat` or the explicit model under test when Eval requires one.
- Use the `lifecycle` returned by `prepare`. Request `--lifecycle session` for a multi-phase `coder`. For `ephemeral`, save the report before calling `manage_subagents(Action="kill", ConversationIds=[id])`. Keep `gated` and `session` children available for follow-ups via `send_message(Recipient=<id>, Message=...)`. Check status with `manage_subagents(Action="list")` and close at the [appropriate checkpoint or mission end](../SKILL.md#mission-scoped-lifecycle).
- When `prepare` returns `dispatch_mode: "cli"` (such as `# app-dispatch: cli` in `mmwstack-models.md` or `MMW_AGY_APP_DISPATCH=cli`), or when `invoke_subagent` only exposes coarse tiers (such as a Claude main conversation), use **Local CLI / Herdr dispatch** below.

## Local CLI / Herdr dispatch

Use `~/.agents/scripts/agy-delegate --role <role>` inside Herdr CLI sessions (`HC_TERMINAL_ID` set), when `prepare` returns `dispatch_mode: "cli"`, or when the main session does not expose explicit Gemini models (run `~/.agents/scripts/agy-delegate --help` for full flags):

```sh
~/.agents/scripts/agy-delegate --role 'PR owner' --assignment-version 2 --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
~/.agents/scripts/agy-delegate --role 'PR owner' --assignment-version 2 --resume <conversation_id> --prompt "<follow-up>"
~/.agents/scripts/agy-delegate close <terminal-or-conversation-id>   # or --all-mine | --force
```

- Launch independent calls as concurrent background shell tasks without polling.
- To upgrade a PR owner's model, keep `--role 'PR owner'` and pass `--model` or `--effort` rather than switching `--role` away from `session` lifecycle routing. Keep the retained assignment on resume. For a pre-migration conversation use its original role and version. For a current scoped coder, use `--role coder --assignment-version 2`.

## Cloud or no-CLI fallback

When `agy` is unavailable, call `invoke_subagent(TypeName="self")`, prepend `Read <path> and follow it in full.` for any static role file (`agents/<role>.md` for specialists, `autopilot-owner.md` and `principles-index.md` for `PR owner`, or just `principles-index.md` for `coder`) plus read-only boundaries when applicable and dynamic routing fields (`Execution environment`, `Ticket URL`, `PR URL`, `Worktree`, `Branch`, `Base branch`), select the exact Gemini model matching `## agy` in `mmwstack-models.md` when `invoke_subagent` exposes explicit Gemini models (otherwise use the closest tier `pro`, `flash`, `flash_lite`, `inherit`), and record the fallback in your report.

For failed or uncertain Herdr close or resume, use the [writer shutdown and release decision](agy-lifecycle.md#confirm-writer-shutdown-and-release). Open the other lifecycle details only when debugging settlement, locking, or the `Stop` hook.
