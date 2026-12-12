# Codex, Claude Code, and Cursor dispatch

Read the active host's section in `~/.agents/mmwstack-models.md` (or the supplied model rule file) before spawning.

| Role | Dispatch target | Notes |
| --- | --- | --- |
| `advisor` and `comment-sicko` | Native `advisor` or `comment-sicko` | Pass the role's configured model and settings. |
| Playbook and general-purpose delegates (coders, readers, reviewers, runners, judges) | Fresh subagent | Pass the role or seat model and settings. |

Native role registration lives in `.codex/agents/` for Codex, `.claude/agents/` for Claude Code, or `.cursor/agents/` for Cursor. On hosts without script auto-injection, prepend `Read <mmw-mode-dir>/references/autopilot-owner.md` and `Read <mmw-mode-dir>/references/principles-index.md` for `coder`, `Read <mmw-mode-dir>/references/principles-index.md` for coding roles (`feature`, `refactoring`, `bug-fix`, `perf-issue`, `hillclimb`), and the dynamic routing fields (`Execution environment`, `Ticket URL`, `PR URL`, `Worktree`, `Base branch`) for ticket-bound assignments.
