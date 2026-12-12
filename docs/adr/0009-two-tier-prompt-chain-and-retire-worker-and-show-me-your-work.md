# ADR 0009: Two-Tier Shared Prompt Architecture and Retirement of `worker.md` and `show-me-your-work`

- **Status:** Accepted
- **Date:** 2026-12-12
- **Issue:** [multi-model-workflow#1832](https://github.com/chancheuklap/multi-model-workflow/issues/1832)

## Context

An empirical audit of Autopilot `PR owner` under the 2026 frontier standard ([ADR 0008](0008-upgrade-writing-for-agents-with-frontier-standard.md)) showed a 4-hop prompt avalanche touching 22 scattered files (847 lines / 85.6 KB) before target-repo instructions or execution tickets. The sprawl came from four structural defects:

1. Mixing main-chat coordinator routing (`mmw-mode/SKILL.md`, GitHub issue writes, human reply rules) with shared execution instructions, causing cross-role contamination when delegates loaded `mmw-mode/SKILL.md` via `AGENTS.md` or `#subagents` links.
2. Forcing every subagent to spend Turn 1 reading `mmw-mode/worker.md` (8 lines of meta filler, speculative bans, and rules duplicated in `autopilot-owner.md`).
3. Maintaining manual TSV decision trails (`show-me-your-work`) despite automatic harness transcripts, git commits, PRs, and `scripts/check` receipts.
4. Wrapping self-documenting CLIs (`scripts/check`, `agy-delegate`) with heavy markdown references (`checks.md` 147 lines, `agy.md` 46 lines) and stacking 5 unconditional links onto one sentence in `opening-a-pr.md`.

## Decision

1. **Two-tier entry boundary**: Only the operator's main chat loads `mmw-mode/SKILL.md` (triage across playbooks, autonomy boundaries, GitHub issue writes, delegation orchestration, human replies). Subagents dispatched by any playbook never load `mmw-mode/SKILL.md`; they directly share role-agnostic execution leaves.
2. **Retire `mmw-mode/worker.md` completely**: Delete `worker.md` and remove its Turn-1 forced load from `host-dispatch/SKILL.md`. Keep `PR owner` write/merge/issue boundaries single-sourced in `autopilot-owner.md`. Drop standalone-`mmwstack` fallback prose because `mmwstack` always pairs with Home Repo.
3. **Retire `show-me-your-work` completely**: Remove `skills/show-me-your-work/` and all decision-trail / `Attention` audit rules across `mmwstack` (keeping `hillclimb.md`'s standalone experiment table `decision.tsv`).
4. **Unify `opening-a-pr.md` and `babysit.md` into one shared PR lifecycle document**: Merge `babysit` as `### Babysit` inside `playbooks/opening-a-pr.md`, strip main-chat GitHub issue writes out of PR delivery, retain mandatory `deslop` and `no-comments` (`comment-sicko`, Option 6B) on source PRs, drop bloated non-principle links (`checks.md`, `technical-writing`, `unslop`), and replace stacked links with conditional single-source principle pointers (`explain-the-number`, `prove-it-works`).
5. **Dual-track principles without copy-paste**: Keep the 42-line `principles-index.md` loaded directly in parallel with `autopilot-owner.md` on coding-delegate kickoffs (flexible discovery) alongside surgical inline pointers at mandatory steps. Never duplicate principle prose into `autopilot-owner.md`.
6. **Multi-host `host-dispatch` + self-documenting CLI (`--help`)**: Retain multi-host routing (`agy`, `droid`, `native`), wire `no-comments` and `autopilot-owner` directly to `host-dispatch` (fixing `no-comments` to pass the `comment-sicko` role), slim `agy.md` to policy and cloud fallback while moving flags/role tables to `agy-delegate --help`, and invoke `scripts/check` directly (`scripts/check --help`).

## Consequences

- Routine source-code `PR owner` mandatory reading drops from ~663 lines (including `mmw-mode` bleed) to ~185 lines with zero cross-role contamination and zero duplicated PR/Babysit or principle rules.
- Paired Home Repo sync narrows `~/.agents/AGENTS.md` L11 to the operator's main chat (without a contradictory skip patch), removes the retired `show-me-your-work` line, and adds the role-to-hook/lifecycle summary to `scripts/agy-delegate --help`.
