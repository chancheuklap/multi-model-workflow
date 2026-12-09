# Antigravity (AGY) dispatch

Dispatch local delegates through `~/.agents/scripts/agy-delegate --role <role>` on the default agent.

```sh
~/.agents/scripts/agy-delegate --role coder --add-dir <worktree> <<'EOF'
<brief starting with worker.md>
EOF
~/.agents/scripts/agy-delegate --resume <conversation_id> <<'EOF'
<follow-up prompt>
EOF
~/.agents/scripts/agy-delegate close <terminal-or-conversation-id>   # or --all-mine | --force
```

Pass repeatable `--add-dir <worktree>` for managed repos, `--prompt-file <path>` for file briefs, `--prompt <text>` for one-liners, and `--issue <repo>#<N>` only for unbound runs (`--issue` auto-infers from worktree branch or prompt URL). Launch independent calls as concurrent background shell tasks without polling.

| `--role` | Prompt body | `## agy` model role | Lifecycle | `PreToolUse` hook policy |
| --- | --- | --- | --- | --- |
| `coder` | `none` | `coder` | `session` | repo gates (all roles) |
| `feature`, `refactoring`, `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb` | `none` | same as `--role` | `gated` | repo gates (all roles) |
| `advisor` | `advisor` | `advisor` | `gated` | repo gates + `advisor` (denies writes, mutating shell/git/`gh`) |
| `comment-sicko` | `comment-sicko` | `judgment and prose` | `ephemeral` | repo gates + `comment-sicko` (denies `write_file`; allows `edit_file`) |
| `verifier`, `code review` | `none` | same as `--role` | `ephemeral` | repo gates (all roles) |
| `reader`, `judgment and prose`, `arena runners`, `arena cross-judge pool` | `none` | same as `--role` | `ephemeral` | repo gates (all roles) |
| `none` | `none` | none | `ephemeral` | repo gates (all roles) |

Repository `PreToolUse` gates apply to all roles, while `advisor` and `comment-sicko` add role-specific denials and automatically prepend `agents/<role>.md` before the caller's brief at runtime.

## Rare overrides

- `--seat <n>` picks the 1-based seat from comma-separated panel entries (`arena runners`, `arena cross-judge pool`).
- `--lifecycle <auto|ephemeral|gated|session>` overrides the role default (`session` for multi-phase owners; `ephemeral` for one-shot helpers).
- `--model <id>` or `--model-role <role>` overrides model selection (`inherit-parent`, `auto`, or an exact AGY ID with optional `--effort`). To upgrade a coder's model, keep `--role coder` and pass `--model` or `--effort` rather than switching `--role` to a non-coder role such as `"judgment and prose"`, which drops `session` lifecycle routing.
- `--prompt-role <advisor|comment-sicko|none>` overrides the injected `agents/*.md` prompt independently of model role.

## Isolation rules

- Keep `--cwd` rooted in the Home Repo and pass managed repos or worktrees only through `--add-dir`.
- Use `scripts/agy-delegate` instead of `swarm` for isolated local conversations.
- Keep `scripts/agy-delegate` on the default agent without passing `--agent` to `agy`.

## Cloud or no-CLI fallback

When `agy` is unavailable, call `invoke_subagent(TypeName="self")` (or `research` for read-only roles such as `advisor`, `reader`, or `verifier`), prepend `Read <Home Repo>/agents/<role>.md and follow it in full.` when the role has a file, use the closest tier (`pro`, `flash`, `flash_lite`, `inherit`), and record the fallback in your report.

Read [agy-lifecycle.md](agy-lifecycle.md) only when debugging failures, lock or `Stop` hook sweep behavior, live-terminal `--resume` reuse, or `--force` close.
