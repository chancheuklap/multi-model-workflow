---
date: 2026-12-08
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1798
---

# Prune `mmw-mode/SKILL.md` to routing pointers and counter-default principles

## Context

After [ADR 0003](0003-fold-principles-into-mmw-mode-references.md) and [ADR 0004](0004-prune-and-sharpen-principles-32-to-26.md), `mmwstack/skills/mmw-mode/SKILL.md` grew to 130 lines and 2,517 words (21.1 KB) loaded on nearly every repository task. An audit against `writing-for-agents` surfaced three sources of Hop-1 bloat:

1. **Downstream restatements.** `SKILL.md` copied the four audience tiers from `references/principles/write-for-where-it-is-read.md`, copied fresh-dispatch, session-root, `worker.md` kickoff, and execution-environment checks from `host-dispatch/SKILL.md`, copied leaf-file rules into all 26 `## Principles` entries, and repeated catalog-loaded triggers for `advisor`, `code-review`, and `benchmark-checklist`.
2. **Intra-file duplication and no-ops.** `## Non-negotiables` repeated triggers already owned by `## Principles`, `## Subagents`, and `## Playbooks`, alongside baseline instructions frontier models obey by default.
3. **Conventional engineering defaults in the top-level index.** Seven of the 26 principles encode standard software practices frontier models already apply by default (`minimize-reader-load`, `boundary-discipline`, `make-operations-idempotent`, `separate-before-serializing-shared-state`, `read-before-you-conclude`, `fix-root-causes`, `test-behavior-not-implementation`).

## Decision

1. **Keep `mmw-mode/SKILL.md` strictly as a top-level router and unique-rule carrier.**
   - Move the remaining tier-specific details (`commit messages`, `create-skill`, and per-tier principle links) into `mmwstack/skills/mmw-mode/references/principles/write-for-where-it-is-read.md` and replace the five-line audience block in `SKILL.md` with a single pointer.
   - Move the mission-scoped lifecycle rules (`ephemeral`, `gated`, `session`, force-close guard) and the "stop or hold order is not reuse" rule into `mmwstack/skills/host-dispatch/SKILL.md`, removing duplicated dispatch prose from `SKILL.md#subagents`.
   - Remove catalog-duplicated triggers (`advisor`, `code-review`, `benchmark-checklist`), intra-file trigger duplicates, and no-op lines while preserving all six section anchors (`#non-negotiables`, `#principles`, `#autonomy`, `#subagents`, `#writing-the-reply`, `#playbooks`) and every `host-dispatch.test.ts` contract.
2. **Narrow `mmw-mode/SKILL.md#principles` to 19 counter-default trigger-only entries.**
   - Strip leaf-body summaries from the 19 kept entries so each entry states only when the principle fires.
   - Remove the 7 conventional engineering defaults from `mmw-mode/SKILL.md#principles` while keeping all 26 leaf files intact under `mmwstack/skills/mmw-mode/references/principles/` and indexed in `mmwstack/docs/guide/08-principles.md`. Direct skill and playbook links to those 7 leaves remain unchanged, and operators can still steer with any of the 26 names.

## Considered options

- **Option A: Keep all 26 entries in `mmw-mode/SKILL.md#principles` as trigger-only lines.** Cuts leaf-body duplication with zero ADR change, but still pays Hop-1 tokens every task to index 7 baseline engineering defaults.
- **Option B: Keep 19 counter-default triggers in `mmw-mode/SKILL.md#principles` and retain all 26 leaves in `references/principles/` + `08-principles.md` (chosen by operator).** Cuts Hop-1 load further while preserving zero broken links and full 26-principle steerability.

## Consequences

- `mmwstack/skills/mmw-mode/SKILL.md` drops by more than half while retaining every unique routing switch, anchor, and test contract.
- `write-for-where-it-is-read.md` becomes the single source of truth for four-tier output routing, and `host-dispatch/SKILL.md` becomes the single source of truth for fresh-dispatch and mission-scoped lifecycle rules.
- All 26 principle leaf references remain shipped under `mmwstack/skills/mmw-mode/references/principles/`; no installed files are deleted by this change.
