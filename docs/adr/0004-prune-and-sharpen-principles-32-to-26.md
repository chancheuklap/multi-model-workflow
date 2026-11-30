---
status: accepted
date: 2026-11-30
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1760
---

# Prune and sharpen `mmwstack` principles from 32 to 26

## Context

After [ADR 0003](0003-fold-principles-into-mmw-mode-references.md) consolidated the 32 principles into `mmwstack/skills/mmw-mode/references/principles/` and indexed them in `mmw-mode/SKILL.md`, a full audit against the principle criteria in `mmwstack/docs/guide/08-principles.md` (falsifiable counter-default rule that redirects a concrete decision and spans multiple workflows) surfaced two problems:

1. **Overlap, stubs, and slogans created retrieval noise in `mmw-mode` `## Principles`.** Four entries duplicated stronger principles (`foundational-thinking`, `laziness-protocol`, `type-system-discipline`, `outcome-oriented-execution`, `redesign-from-first-principles`), one was an unfalsifiable slogan (`experience-first`), one was a 32-word single-playbook stub (`exhaust-the-design-space`), and one was an unconditional internal-API tactic that risks breaking external installed bases (`migrate-callers-then-delete-legacy-apis`).
2. **Two cross-cutting counter-default rules existed only as scattered prose across 6 to 8 skills.** Fresh-context isolation to remove self-review bias and anchoring appeared across `mmw-mode`, `ambiguity-scan`, `code-review`, `arena`, `eval`, `multi-phase-plan`, `no-comments`, `show-me-your-work`, and `writing-for-agents`, while naming silent failure modes appeared across `to-spec`, `to-tickets`, `ambiguity-scan`, `write-tests`, and the formal verification skills.

## Decision

1. **Delete 4 retired principle files outright.**
   - `exhaust-the-design-space.md` (keep competing-variants switcher rule inline in `playbooks/prototype.md`).
   - `foundational-thinking.md` (covered by `model-the-domain`, `separate-before-serializing-shared-state`, `subtract-before-you-add`, and `sequence-verifiable-units`).
   - `experience-first.md` (keep concrete user-facing rules in `subtract-before-you-add`, `prototype.md`, `write-for-where-it-is-read`, and `design-artifact`).
   - `migrate-callers-then-delete-legacy-apis.md` (keep scoped internal-API cleanup rule with installed-base caveat inline in `playbooks/refactoring.md`).
2. **Merge 4 overlapping principles into surviving hosts and delete the retired files.**
   - `laziness-protocol.md` and `outcome-oriented-execution.md` merge into `subtract-before-you-add.md`.
   - `type-system-discipline.md` merges into `model-the-domain.md` (branded primitives, exhausted unions, schema-derived types, `typescript-best-practices` pointer) and `boundary-discipline.md` (boundary parsing of untyped external data).
   - `redesign-from-first-principles.md` merges into `first-principles-thinking.md` (integrating new requirements cleanly instead of bolting on).
3. **Add 2 new principles and strengthen 2 existing ones.**
   - Add `fresh-eyes-beat-self-review.md` under `Delegation` and wire it at every isolated review, verification, eval grading, and retry decision site.
   - Add `name-the-silent-failure.md` under `Verification` and wire it at spec testing decisions, ticket acceptance criteria, ticket ambiguity scans, test writing, and formal verification broken-variant checks.
   - Strengthen `sequence-verifiable-units.md` with vertical slices / tracer bullets (wired from `to-tickets/references/split.md`) and `prove-it-works.md` with post-write readback from the system of record (wired from `playbooks/opening-a-pr.md` and `to-tickets/SKILL.md`).
4. **Maintain upstream `pstack` sync mapping.** Future upstream `pstack` diffs targeting any of the 8 retired principles map onto the host files listed above or drop if already covered by inline playbook rules.

## Considered options

- **Keep all 32 principles and only add the 2 new ones (34 total).** Avoids breaking upstream 1:1 file parity, but permanently retains duplicated entries, slogans, and single-playbook stubs in every `mmw-mode` Hop-1 load. Rejected because Hop-1 principle quality depends on every name steering a distinct, falsifiable decision.
- **Prune and sharpen to 26 non-overlapping principles with complete caller wiring (chosen).** Cuts noise in `mmw-mode/SKILL.md`, codifies the two missing cross-cutting rules as steerable names, and preserves zero orphan principles across `mmwstack/skills/`.

## Consequences

- `mmwstack` ships exactly 26 principle leaf references under `mmwstack/skills/mmw-mode/references/principles/`, with zero orphan principles and zero stale links to retired principle names.
- Top-level `mmwstack` skill count stays at 57 (zero new Hop-0 tokens).
- Installing this release into the Home Repo removes the 8 retired leaf files from `skills/mmw-mode/references/principles/` and updates `docs/guide/08-principles.md`, `docs/guide/README.md`, `docs/glossary/engineering-design/GLOSSARY.md`, and `docs/mmwstack-README.md`.
