# Factory Droid dispatch

Read `## droid` in `~/.agents/mmwstack-models.md` (or the supplied model rule file) before spawning.

| Role | Dispatch target | Notes |
| --- | --- | --- |
| `advisor` and `comment-sicko` | Native `advisor` or `comment-sicko` in `.factory/droids/` | Bound to its tier in `.factory/droids/`. `comment-sicko` runs read-only. |
| `PR owner` and scoped `coder` | Built-in `worker` | Use the [existing model entries](#existing-model-entries). |
| Other playbook and skill delegates | Built-in `worker` when writes are needed, or `explorer` for read-only work | Use the assignment or seat entry in `## droid`. |

Pass the selected tier as `Task.complexity`. Report a seat unavailable if neither built-in honors both tools and tier. Sync `.factory/droids/` before launch whenever a Factory tier binding changes or a model rule changes the `advisor` or `judgment and prose` tier. Give `PR owner` one pointer each to the [owner instructions](../../mmw-mode/references/autopilot-owner.md) and [principles index](../../mmw-mode/references/principles-index.md). Give scoped `coder` the principles index only.

## Existing model entries

On Droid, Claude Code and Cursor, select the existing entry for the invoking workflow.

| Workflow | Entry |
| --- | --- |
| Autopilot-full PR owner | `coder` |
| Feature, Refactoring or Visual parity | `feature, refactoring` |
| Bug fix | `bug-fix` |
| Perf issue | `perf-issue` |
| Hillclimb | `hillclimb` |
