# Factory Droid, Claude Code and Cursor dispatch

Before spawning, read the active host section in `~/.agents/mmwstack-models.md` or the supplied rule file. Match the workflow to its [model entry](#existing-model-entries) and the assignment to its native agent.

Use the emitted brief when available. Without automatic injection, prepend `Read <mmw-mode-dir>/references/principles-index.md` for scoped `coder` and `PR owner`. For `PR owner`, put `Read <mmw-mode-dir>/references/autopilot-owner.md` first. For verification, supply `pr-verifier.md` if missing. For ticket-bound assignments prepend any missing fields: `Execution environment`, `Ticket URL`, `PR URL` if any, `Worktree`, `Branch` and `Base branch`.

## Claude Code and Cursor

Pass the configured role or seat model and settings. Use the native `advisor` and `comment-sicko` for those roles and a fresh subagent otherwise. Apply the shared project access boundary to read-only assignments.

## Factory Droid

Use native `advisor` and read-only `comment-sicko`. Sync `.factory/droids/` before launch after any tier binding change or rule change to the `advisor` or `judgment and prose` tier.

For other roles use `worker` for writes and `explorer` for read-only work. Pass the role or seat tier from `## droid` as `Task.complexity`. Report a seat unavailable if neither built-in honors both tools and tier.

## Existing model entries

| Workflow | Entry |
| --- | --- |
| Autopilot-full PR owner | `coder` |
| Feature, Refactoring or Visual parity | `feature, refactoring` |
| Bug fix | `bug-fix` |
| Perf issue | `perf-issue` |
| Hillclimb | `hillclimb` |
