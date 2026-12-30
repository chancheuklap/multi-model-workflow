# Antigravity (AGY) dispatch

Use the prepared brief from the caller when available. Supply [required fields](../SKILL.md#brief-rules) missing from the brief via adapter options or the message. Check uncertain inputs with `--dry-run`. On resume send only the delta.

Use isolated subagents or `scripts/agy-delegate` (not `swarm`), and never pass `--agent` to `agy`. Use `--role 'PR owner'` for full delivery or `--role coder` for scoped coding, with `--assignment-version 2` for either fresh assignment. If the installed adapter or model rule rejects the assignment generation, stop affected launches until the paired versions match.

AGY needs the owner workspace at launch. If the emitted Autopilot `start` still needs to create it, run that command once, give the exact worktree to the adapter and add `--workspace <path>` to the owner's start line.

Allow `comment-sicko` to delete comments directly in its assigned scope.

## AGY Desktop App native dispatch (preferred when available)

Use native `invoke_subagent` when running in AGY Desktop App (`HC_TERMINAL_ID` unset) and your `invoke_subagent` `Model` enum exposes explicit Gemini models:

```sh
~/.agents/scripts/agy-delegate prepare --role 'PR owner' --assignment-version 2 --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
```

- When `prepare` returns `dispatch_mode: "native"`, call `invoke_subagent(TypeName="self", Model=<native_model>, Role=<role_title>, Prompt=<prompt>)`. Preserve all metadata, including any hook role used for project access checks. Use `fallback_native_models` for model quota errors. For a full native slot pool, queue the assignment and apply [admission](admission.md) if capacity is unclear. For Arena and Eval select the ordered seat with `--seat` or the explicit model under test when Eval requires one.
- Use the `lifecycle` returned by `prepare`. Request `--lifecycle session` for a multi-phase `coder`. Check status with `manage_subagents(Action="list")`, follow up via `send_message(Recipient=<id>, Message=...)` and call `manage_subagents(Action="kill", ConversationIds=[id])` only at [lifecycle close](../SKILL.md#mission-scoped-lifecycle).

## Local CLI / Herdr dispatch

Use the CLI inside Herdr (`HC_TERMINAL_ID` set), when `prepare` returns `dispatch_mode: "cli"` or when explicit Gemini models are unavailable. Run `~/.agents/scripts/agy-delegate --help` for flags.

Keep the default `--mode auto`. Reserve `--mode herdr` for active Herdr Core terminals. In Herdr, keep the default `--timeout 0s` unless authorized to interrupt work. A positive timeout can terminate a working, unpinned child. Viewing a terminal does not protect it from failure cleanup.

```sh
~/.agents/scripts/agy-delegate --role 'PR owner' --assignment-version 2 --add-dir <worktree> --issue <repo>#<N> [--base <branch>] [--pr <url-or-num>] <<'EOF'
<dynamic authorization and ephemeral runtime fences>
EOF
~/.agents/scripts/agy-delegate --role 'PR owner' --assignment-version 2 --resume <conversation_id> --prompt "<follow-up>"
~/.agents/scripts/agy-delegate close <terminal-or-conversation-id>
```

- Launch independent calls as concurrent background shell tasks without polling.
- To upgrade a PR owner's model, keep `--role 'PR owner'` and pass `--model` or `--effort` rather than switching `--role` away from `session` lifecycle routing. Keep the retained assignment on resume. For a pre-migration conversation use its original role and version.

## Cloud or no-CLI fallback

When `agy` is unavailable, call `invoke_subagent(TypeName="self")` with the emitted brief or an equivalent [brief](../SKILL.md#brief-rules). For missing static role instructions, prepend `Read <path> and follow it in full.` for `agents/<role>.md` for specialists, `autopilot-owner.md` and `principles-index.md` for `PR owner`, just `principles-index.md` for `coder`, or `pr-verifier.md` for verification. State the applicable read-only boundary. Select the exact Gemini model matching `## agy` in `mmwstack-models.md` when explicit models are available. Otherwise use the closest supported tier (`pro`, `flash`, `flash_lite`, `inherit`) and record the fallback.

For failed or uncertain Herdr close or resume, use the [writer shutdown and release controls](agy-lifecycle.md#confirm-writer-shutdown-and-release).

For authentication errors or an uncertain conversation ID or transcript location, use [AGY runtime records](agy-runtime.md).
