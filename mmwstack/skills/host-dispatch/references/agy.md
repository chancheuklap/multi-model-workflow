# Antigravity (AGY) dispatch

Use isolated subagents or `scripts/agy-delegate`. The adapter assembles the fixed role instructions and routing fields from the assignment and launch arguments. Supply only the dynamic brief. Use `--role 'PR owner'` for full delivery or `--role coder` for scoped coding, with `--assignment-version 2` for either fresh assignment. If the installed adapter or model rule rejects the assignment generation, stop affected launches until the paired versions match. Keep the existing tools and assignment of already-retained work.

## AGY Desktop App native dispatch (preferred when available)

Use native `invoke_subagent` when running in AGY Desktop App (`HC_TERMINAL_ID` unset) and your `invoke_subagent` `Model` enum exposes explicit Gemini models (for example `Gemini Neon (High)`):

```sh
~/.agents/scripts/agy-delegate prepare --role 'PR owner' --assignment-version 2 --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
```

- When `prepare` returns `dispatch_mode: "native"`, start a fresh child with `invoke_subagent(TypeName="self", Model=<native_model>, Role=<role_title>, Prompt=<prompt>)`. Keep the prepared dispatch metadata intact for the project access check. On model quota or capacity errors, follow `fallback_native_models`. For Arena and Eval select the ordered seat with `--seat` or the explicit model under test when Eval requires one.
- For `ephemeral` assignments (`reader`, `judgment and prose`, `verifier`, `code review`, `comment-sicko`, `arena runners`, `arena judge`), preserve the report and terminate with `manage_subagents(Action="kill", ConversationIds=[id])`.
- For `gated` (`coder`, `advisor`) and `session` (`PR owner`, optionally a multi-phase `coder`) assignments, keep the subagent available. Inspect children with `manage_subagents(Action="list")`, send bounded follow-ups or corrections with `send_message(Recipient=<id>, Message=...)`, and close at checkpoint or mission end. Set `--lifecycle session` when starting a multi-phase `coder`.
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
- Keep the retained assignment on resume. For a pre-migration conversation use its original role and version. For a current scoped coder, use `--role coder --assignment-version 2`. Pass an authorized model or effort override separately from the assignment.

## Cloud or no-CLI fallback

When `agy` is unavailable, start a fresh `invoke_subagent(TypeName="self")` with the routing envelope and applicable project access boundary. Point once to the [owner instructions](../../mmw-mode/references/autopilot-owner.md) and [principles index](../../mmw-mode/references/principles-index.md) for `PR owner`, the principles index for `coder`, or the [Advisor](../../../agents/advisor.md) or [Comment Sicko](../../../agents/comment-sicko.md) instructions for those specialists. Select the exact model matching `## agy` in `mmwstack-models.md` when `invoke_subagent` exposes it. Otherwise use the existing closest tier (`pro`, `flash`, `flash_lite`, `inherit`). Record the fallback in your report.

Read [agy-lifecycle.md](agy-lifecycle.md) only when debugging Herdr failures, lock or `Stop` hook sweep behavior, live-terminal `--resume` reuse, or `--force` close.
