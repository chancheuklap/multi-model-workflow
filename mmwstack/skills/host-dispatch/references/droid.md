# Factory Droid dispatch

Read `## droid` in `~/.agents/mmwstack-models.md` (or the supplied model rule file) before spawning. Use the [existing model entries](#existing-model-entries).

| Role | Dispatch target | Notes |
| --- | --- | --- |
| `advisor` and `comment-sicko` | Native `advisor` or `comment-sicko` in `.factory/droids/` | Bound to its tier in `.factory/droids/`. `comment-sicko` runs read-only. |
| Playbook and general-purpose delegates (coders, readers, reviewers, runners, judges) | Built-in `worker` when writes are needed, or `explorer` for read-only work | Pass the role or seat tier from `## droid` as `Task.complexity`. Report a seat unavailable if neither built-in honors both tools and tier. |

Sync `.factory/droids/` before launch whenever a Factory tier binding changes or a model rule changes the `advisor` or `judgment and prose` tier. On hosts without script auto-injection, prepend `Read <mmw-mode-dir>/references/autopilot-owner.md` and `Read <mmw-mode-dir>/references/principles-index.md` for `PR owner`, `Read <mmw-mode-dir>/references/principles-index.md` for scoped `coder`, and the dynamic routing fields (`Execution environment`, `Ticket URL`, `PR URL`, `Worktree`, `Branch`, `Base branch`) for ticket-bound assignments.

## Existing model entries

On Droid, Claude Code and Cursor, select the existing entry for the invoking workflow.

| Workflow | Entry |
| --- | --- |
| Autopilot-full PR owner | `coder` |
| Feature, Refactoring or Visual parity | `feature, refactoring` |
| Bug fix | `bug-fix` |
| Perf issue | `perf-issue` |
| Hillclimb | `hillclimb` |
