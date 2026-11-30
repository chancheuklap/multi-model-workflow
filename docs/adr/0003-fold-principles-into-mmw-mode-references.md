---
status: accepted
date: 2026-11-30
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1751
---

# Fold principle skills into `mmw-mode` leaf references

## Context

`mmwstack` previously exposed all 32 engineering principles twice in every working session:

1. As 32 top-level skills (`mmwstack/skills/principle-*/SKILL.md`) sitting in the always-loaded Hop-0 skill catalog on every turn (2,162 meter-tokens total, of which 1,175 tokens were fixed name and path overhead alone).
2. As a 51-line grouped `## Principles` index inside `mmwstack/skills/mmw-mode/SKILL.md` (7,492 chars), repeating the same 32 triggers with drifted wording whenever `mmw-mode` loaded.

Following [ADR 0001](0001-single-entry-routing-to-protect-operator-attention.md) and `#1748` (PR `#1749`), `mmw-mode` is the default workflow router loaded first for goals, problems, and repository tasks, and other skills link directly to individual principle leaf files by relative path. Maintaining 32 top-level `principle-*` skills duplicated the index and spent 2,162 Hop-0 tokens even on non-engineering turns.

## Decision

1. **Move all 32 principle leaves into `mmwstack/skills/mmw-mode/references/principles/<name>.md`.** Strip top-level skill YAML frontmatter from the moved leaves so hosts no longer register 32 separate `principle-*` skills at Hop 0.
2. **Keep `mmwstack/skills/mmw-mode/SKILL.md` `## Principles` as the single grouped index.** Callers across `mmwstack/` link directly to the leaf markdown file (`references/principles/<name>.md` or relative path), preserving progressive disclosure and canonical `principle-<name>` steering terms.
3. **Map upstream `pstack` principle updates during sync.** Upstream `upstream/pstack/skills/principle-<name>/SKILL.md` diffs map into `mmwstack/skills/mmw-mode/references/principles/<name>.md` plus the matching index line in `mmw-mode/SKILL.md`.

## Considered options

- **Keep 32 top-level skills and delete `## Principles` from `mmw-mode/SKILL.md`.** Eliminates Hop-1 duplication with zero link migration, but leaves ~1,960 Hop-0 tokens (including 1,175 tokens of fixed path overhead) permanently loaded on every turn in an ungrouped alphabetical list. Rejected because Hop-0 catalog bloat was the primary cost.
- **Fold the 32 leaves into `mmw-mode/references/principles/` with one grouped index in `mmw-mode/SKILL.md` (chosen).** Cuts 2,162 Hop-0 tokens per turn (89 → 57 skills), preserves grouped retrieval (`Core`, `Architecture`, `Verification`, `Delegation`, `Meta`) at Hop 1, and keeps all 240 relative links working for direct skill calls.

## Consequences

- Top-level `mmwstack` skill count drops from 89 to 57, saving 2,162 Hop-0 tokens per turn across every session.
- `mmw-mode/SKILL.md` is the single source of truth for the principle index; every relative link in `mmwstack/` points to `mmw-mode/references/principles/<name>.md`.
- Installing this release into the Home Repo removes the 32 retired `skills/principle-*` directories.
