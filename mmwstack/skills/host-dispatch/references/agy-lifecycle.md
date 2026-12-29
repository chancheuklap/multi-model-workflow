# Antigravity (AGY) lifecycle and runtime internals

Use the relevant section for uncertain close or resume, or to diagnose settlement, locking or the `Stop` hook.

## AGY App and `agy` CLI runtime boundary

- Keep default `--mode auto` with `scripts/agy-delegate`; reserve `--mode herdr` for active Herdr Core terminals.
- `scripts/agy-delegate` launches `agy` CLI under `~/.gemini/antigravity-cli/`, separate from AGY App (`~/.gemini/antigravity/`) and AGY IDE (`~/.gemini/antigravity-ide/`).
- Pass only `agy` CLI or `scripts/agy-delegate` conversation IDs to `--resume`, never AGY App or AGY IDE IDs.
- When reporting `agy` CLI delegates inside AGY App, cite `transcript_path` instead of `conversation://<child-id>` links.
- `agy` CLI stores authentication and settings separately from AGY App. If `scripts/agy-delegate` fails with an authentication error inside a logged-in AGY App session, report that `agy` CLI needs re-authentication rather than retrying as a network error.
- When searching local AGY history (such as in `recall`), inspect both `~/.gemini/antigravity/` and `~/.gemini/antigravity-cli/` when present.

## Lifecycle and settlement

Follow the [lifecycle](../SKILL.md#mission-scoped-lifecycle) returned by the adapter. Preserve the original assignment and class on pre-migration resumes. For explicit overrides, use `--lifecycle session` for multi-turn owners or `--lifecycle ephemeral` for one-shot helpers.

Herdr can auto-close settled one-shot children. The parent `Stop` hook can also sweep settled, consumed `gated` children. To diagnose missed sweeps, match `turn_token` against the parent transcript. A null token alone proves nothing about settlement. Check the terminal address or conversation ID when the label is absent. Keep `session` children across turns, `Hold` and `Audit tick`. Check ownership after parent exit.

## Live-terminal reuse on `--resume`

Resume the CLI conversation through the adapter. A compatible settled child keeps its class unless overridden and returns only the new turn. If busy, unsettled, locked or unreadable, resolve the existing child before retrying. Never start a duplicate to bypass a refusal. Model changes and cold resumes require confirmed release, including prior Herdr ownership when a headless resume has a Herdr endpoint.

## Confirm writer shutdown and release

Use the adapter's observed outcome on close, replacement, and cold resume. A turn result, parent exit, kill request, or missing conversation label alone cannot release an assignment. The adapter checks native parent and descendant linkage, including live descendants of a finished delegate record. A surviving linked writer or unresolved lookup holds the affected assignment. A confirmed unrelated assignment may continue. Keep the existing claim and reconcile local and remote writes before transfer.

Use confirmed process stop and terminal record removal for shutdown and release. Treat `terminal_closed: false`, `deferred`, or a failed or unknown cleanup result as unresolved. Use the active host's capacity observation separately when deciding whether another assignment can start.

Only the parent (`HC_TERMINAL_ID`) closes direct children. Terminal cleanup preserves transcripts and SQLite history.

- **Normal close.** Use `scripts/agy-delegate close <target>` for a settled child, including a named `session`, or `close --all-mine` for eligible non-session children and finished records. Leave working, blocked and pinned children alone. A detected view or peek defers closure even on exit 0.
- **Forced close.** Reserve `--force` for operator `Stop`, `Pause safely` or stuck-agent replacement. A targeted force can close a pinned child. Bulk force skips pinned children but can close active, blocked, focused and session children. Confirm release in both cases.
- **Failure cleanup.** Check the error, screen output and `transcript_path`. Focus offers no protection. A positive `--timeout` can kill an unpinned working child. Confirm release before trying the next `# fallback:` candidate.
