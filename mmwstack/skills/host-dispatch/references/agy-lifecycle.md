# Antigravity (AGY) lifecycle and runtime internals

Consult this file only when debugging failures, lock or `Stop` hook sweep behavior, live-terminal `--resume` reuse, or `--force` close.

## AGY App and `agy` CLI runtime boundary

- Keep default `--mode auto` with `scripts/agy-delegate`; reserve `--mode herdr` for active Herdr Core terminals.
- `scripts/agy-delegate` launches `agy` CLI under `~/.gemini/antigravity-cli/`, separate from AGY App (`~/.gemini/antigravity/`) and AGY IDE (`~/.gemini/antigravity-ide/`).
- Pass only `agy` CLI or `scripts/agy-delegate` conversation IDs to `--resume`, never AGY App or AGY IDE IDs.
- When reporting `agy` CLI delegates inside AGY App, cite `transcript_path` instead of `conversation://<child-id>` links.
- `agy` CLI stores authentication and settings separately from AGY App. If `scripts/agy-delegate` fails with an authentication error inside a logged-in AGY App session, report that `agy` CLI needs re-authentication rather than retrying as a network error.
- When searching local AGY history (such as in `recall`), inspect both `~/.gemini/antigravity/` and `~/.gemini/antigravity-cli/` when present.

## Lifecycle classes and `--lifecycle auto` routing

Mission-scoped roles follow [host-dispatch](../SKILL.md#mission-scoped-lifecycle). Under `scripts/agy-delegate`, `Main chat` and `Root coordinator` remain `top-level`, while Herdr child terminals run as:

| Class | Herdr close behavior (always preserves on-disk transcript and SQLite history) |
| --- | --- |
| `ephemeral` | Auto-closes terminal and Herdr Core record after settlement (never if `herdr.pinned`; deferred while focused until focus moves away). |
| `gated` | Stays live for parent review or follow-up; closes via explicit `close` or parent `Stop` hook fallback sweep once settled, consumed, unpinned, unfocused, and `done` or `idle`. |
| `session` | Survives across parent turns, `Hold`, and `Audit tick` until explicit `close` at mission end, stuck replacement, operator `Stop`, `Pause safely`, or parent exit. |

Nested `ephemeral` and `gated` children under a `session` parent close under their own classes without waiting for the parent.

Pass `--lifecycle auto` by default or `--lifecycle ephemeral|gated|session` to override (invalid values fail fast before launch; headless mode validates and exits on completion). Resolution order for `auto`:

1. Explicit non-`auto` `--lifecycle` wins.
2. Live-terminal `--resume <id>` keeps the reused terminal's `agy_delegate_lifecycle` label.
3. Specialist hook or legacy `--agent` overrides (`advisor` maps to `gated`; `comment-sicko` maps to `ephemeral`).
4. Resolved `modelRole` (`coder` maps to `session`; `advisor`, `feature, refactoring`, `feature`, `refactoring`, `bug-fix`, `perf-issue`, and `hillclimb` map to `gated`; `verifier`, `reader`, `code review`, `judgment and prose`, `arena runners`, and `arena cross-judge pool` map to `ephemeral`).
5. `--role` fallback (`mmw-agent` maps to `gated`; `none` or unrecognized maps to `ephemeral`).

Override with `--lifecycle session` for non-`coder` multi-turn owners (such as a `Feature` multi-phase single owner), or `--lifecycle ephemeral` for one-shot `mmw-agent` helpers.

## Per-turn `turn_token` and settlement

On a clean Herdr turn, `scripts/agy-delegate` locks the terminal, writes `agy_delegate_settled=1` and a fresh `agy_delegate_turn_token`, and emits `turn_token` in stdout JSON. The parent `Stop` hook sweep matches `agy_delegate_turn_token` in the parent transcript (falling back to terminal address or `agy_conversation_id` if absent) before closing a `gated` child.

`turn_token` is `null` for headless runs, already-`finished` terminals, or when token writing is skipped (fresh `hc get` shows `working` or `blocked`, lock timeout, or `hc label` failure).

## Live-terminal reuse on `--resume`

In Herdr interactive mode, `--resume <conversation_id>` acquires the conversation lock and inspects live direct children matching `agy_conversation_id=<conversation_id>`. Non-`not_found` errors from `hc ls` or `hc get` and lock timeouts fail closed without spawning a duplicate.

- **Busy rejection.** Fails fast non-zero (naming terminal address and status) if any matching child has `agy_delegate_settled=0` or status other than `done` or `idle` (`working`, `blocked`, `booting`, or missing).
- **Compatible reuse.** If a settled child matches explicit `--model` or `--model-role` constraints, locks it, sends the follow-up via `hc send`, returns only the new turn output, and restores prior labels before releasing the lock on `hc send` failure instead of leaving the child corrupted. Keeps existing `agy_delegate_lifecycle` unless overridden.
- **Model mismatch.** Locks and closes the old child before cold-starting the new model (inheriting `agy_delegate_lifecycle` under `auto`). Fails fast non-zero without spawning if the old child is `herdr.pinned`, focused, busy, or cannot close.
- **No live child.** Starts a fresh Herdr child terminal with `agy --conversation <id>`.

## Close commands, failures, and protection

Only the parent session (`HC_TERMINAL_ID`) closes its direct children; every close preserves the on-disk transcript and SQLite history. Automatic cleanup and non-forced close commands never kill a terminal that is `working`, post-boot `blocked` (`Needs you`), or `herdr.pinned`, and defer closing while the operator views or peeks it.

| Command | Behavior |
| --- | --- |
| `scripts/agy-delegate close <target>` | Closes an unpinned, unfocused `done` or `idle` direct child (including named `session`) via `hc kill` and `hc rm`. Fails non-zero if `working`, `blocked`, or `herdr.pinned`; exits 0 with `deferred` if focused. |
| `scripts/agy-delegate close --all-mine` | Closes all eligible non-`session` direct children (`ephemeral`, `gated`, focus-deferred) and reaps `finished` records; skips `session`, `working`, `blocked`, `herdr.pinned`, and defers focused. |
| `... --force` | Use only for operator `Stop`, `Pause safely`, or stuck-agent replacement (including active `PR owner` sessions). `close <target> --force` closes unconditionally. `close --all-mine --force` closes all direct children (`session`, `working`, `blocked`, focused) while preserving `herdr.pinned` unless named directly. |

Failure paths (non-zero exit, lost process, `error`, model mismatch, `--timeout`, or `authTimeout` after a 15-second startup `auth` block) return error detail, screen output, and `transcript_path`. Failure cleanup locks the terminal and re-checks fresh `hc get`, skipping kill with `terminal_closed: false` on `herdr.pinned`, lock timeout, or non-`not_found` `hc get` error; on `authTimeout` it also skips when `working` or non-`auth` post-boot `blocked`; on `error` or model mismatch it also skips when `working` or any `blocked` (`--timeout` kills unpinned children even if `working`); otherwise it kills and removes the child immediately. Fallback spawning never runs while a failed terminal remains live. Retriable `# fallback:` attempts clean up each failed attempt terminal before trying the next model candidate, and an exhausted chain fails non-zero.
