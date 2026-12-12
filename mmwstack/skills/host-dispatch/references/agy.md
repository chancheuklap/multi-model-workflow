# Antigravity (AGY) dispatch

Dispatch local delegates through `~/.agents/scripts/agy-delegate --role <role>` (run `~/.agents/scripts/agy-delegate --help` for full flags, role-to-model/hook/lifecycle mapping, and `close` options).

```sh
~/.agents/scripts/agy-delegate --role coder --add-dir <worktree> <<'EOF'
<brief>
EOF
~/.agents/scripts/agy-delegate --resume <conversation_id> --prompt "<follow-up>"
~/.agents/scripts/agy-delegate close <terminal-or-conversation-id>   # or --all-mine | --force
```

- Launch independent calls as concurrent background shell tasks without polling.
- To upgrade a coder's model, keep `--role coder` and pass `--model` or `--effort` rather than switching `--role` away from `session` lifecycle routing.
- Use `scripts/agy-delegate` (not `swarm`) for isolated local conversations, and keep `scripts/agy-delegate` on the default agent without passing `--agent` to `agy`.

## Cloud or no-CLI fallback

When `agy` is unavailable, call `invoke_subagent(TypeName="self")` (or `research` for read-only roles such as `advisor`, `reader`, or `verifier`), prepend `Read <Home Repo>/agents/<role>.md and follow it in full.` when the role has a file, use the closest tier (`pro`, `flash`, `flash_lite`, `inherit`), and record the fallback in your report.

Read [agy-lifecycle.md](agy-lifecycle.md) only when debugging failures, lock or `Stop` hook sweep behavior, live-terminal `--resume` reuse, or `--force` close.
