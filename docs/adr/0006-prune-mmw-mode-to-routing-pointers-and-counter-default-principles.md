---
date: 2026-12-08
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1798
---

# Prune `mmw-mode/SKILL.md` to routing pointers and counter-default principles

## Context

After [ADR 0003](0003-fold-principles-into-mmw-mode-references.md) and [ADR 0004](0004-prune-and-sharpen-principles-32-to-26.md), `mmwstack/skills/mmw-mode/SKILL.md` grew to 130 lines and 2,517 words (21.1 KB) loaded on nearly every repository task. An audit against `writing-for-agents` surfaced three sources of Hop-1 bloat:

1. **Downstream restatements.** `SKILL.md` copied the four audience tiers from `references/principles/write-for-where-it-is-read.md`, copied fresh-dispatch, session-root, `worker.md` kickoff, and execution-environment checks from `host-dispatch/SKILL.md`, copied leaf-file rules into all 26 `## Principles` entries, and repeated catalog-loaded triggers for `advisor`, `code-review`, and `benchmark-checklist`.
2. **Intra-file duplication and no-ops.** `## Non-negotiables` repeated triggers already owned by `## Principles`, `## Subagents`, and `## Playbooks`, alongside baseline instructions frontier models obey by default.
3. **Downstream-covered engineering defaults in the top-level index.** Four of the 26 principles encode standard engineering practices that frontier models already apply by default and that are wired directly from the skills and playbooks where they apply (`minimize-reader-load`, `boundary-discipline`, `make-operations-idempotent`, `test-behavior-not-implementation`).

A fresh-eyes review of the initial cut also showed that over-aggressive pruning risks stripping load-bearing "why" explanations (causal models and anti-default intent that let an agent generalize to novel cases) and demoting three genuinely counter-default principles that lack universal playbook coverage (`fix-root-causes`, `read-before-you-conclude`, `separate-before-serializing-shared-state`).

## Decision

1. **Keep `mmw-mode/SKILL.md` as a top-level router and unique-rule carrier while preserving load-bearing "why" cues.**
   - Move the remaining tier-specific details (`commit messages`, `create-skill`, and per-tier principle links) into `mmwstack/skills/mmw-mode/references/principles/write-for-where-it-is-read.md`, and keep a single `Non-negotiables` routing line in `SKILL.md` explaining that tiering keeps human visual rules out of agent artifacts and keeps `spec` engineering sections unthinned.
   - Move mission-scoped lifecycle rules (`ephemeral`, `gated`, `session`, force-close guard), fresh-worker handoff and stop-or-hold rules, and the receiving-workspace `worker.md` path plus the session-root rationale ("so owner instructions, hooks, skills, and role definitions stay active") into `mmwstack/skills/host-dispatch/SKILL.md`.
   - Remove catalog-duplicated triggers (`advisor`, `code-review`, `benchmark-checklist`), intra-file trigger duplicates, and no-op lines while preserving all six section anchors (`#non-negotiables`, `#principles`, `#autonomy`, `#subagents`, `#writing-the-reply`, `#playbooks`), every `host-dispatch.test.ts` contract, direct `unslop` reachability in `## Writing the reply`, and the anti-sycophancy mental model in `## Autonomy`.
2. **Narrow `mmw-mode/SKILL.md#principles` to 22 counter-default trigger-only entries.**
   - Strip leaf-body summaries from the 22 kept entries so each entry states when the principle fires and its core counter-default anchor.
   - Remove the 4 downstream-covered baseline defaults (`minimize-reader-load`, `boundary-discipline`, `make-operations-idempotent`, `test-behavior-not-implementation`) from `mmw-mode/SKILL.md#principles` while keeping all 26 leaf files intact under `mmwstack/skills/mmw-mode/references/principles/` and indexed in `mmwstack/docs/guide/08-principles.md`. Direct skill and playbook links remain unchanged, and operators can steer with any of the 26 names.
3. **Encode "keep load-bearing why" directly in `writing-for-agents/SKILL.md` instead of a standalone ADR.**
   - Add the keep-why rule under `## Pruning` in `mmwstack/skills/writing-for-agents/SKILL.md` so every future prompt edit sees it at authoring time rather than leaving it passive in `docs/adr/`.

## Considered options

- **Option A: Keep all 26 entries in `mmw-mode/SKILL.md#principles` as trigger-only lines.** Cuts leaf-body duplication with zero index split, but still pays Hop-1 tokens every task to index 4 baseline engineering defaults already wired downstream.
- **Option B (19 + 7): Demote 7 engineering principles from `SKILL.md#principles`.** Rejected after fresh-eyes audit showed `fix-root-causes`, `read-before-you-conclude`, and `separate-before-serializing-shared-state` counter common frontier-model failure modes and are not linked from every relevant playbook.
- **Option B refined (22 + 4) plus keep-why rule in `writing-for-agents` (chosen).** Cuts Hop-1 size nearly in half while keeping every counter-default trigger, load-bearing rationale, link, and steering name intact.

## Consequences

- `mmwstack/skills/mmw-mode/SKILL.md` drops by ~45% while retaining every unique routing switch, counter-default trigger, load-bearing rationale, anchor, and test contract.
- `write-for-where-it-is-read.md` owns the four-tier output routing matrix, `host-dispatch/SKILL.md` owns fresh-dispatch, session-root rationale, and mission-scoped lifecycle rules, and `writing-for-agents/SKILL.md` enforces preserving causal "why" explanations during pruning.
- All 26 principle leaf references remain shipped under `mmwstack/skills/mmw-mode/references/principles/`; no installed files are deleted by this change.
