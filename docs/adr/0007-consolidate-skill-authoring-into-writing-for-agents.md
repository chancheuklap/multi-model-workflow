---
date: 2026-12-11
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1826
---

# Consolidate skill authoring and optimization guidance into `writing-for-agents`

## Context

Skill authoring and optimization rules in `mmwstack` had fragmented across six active files:

1. `mmwstack/skills/writing-for-agents/SKILL.md` and a 21-line `references/skill-mechanics.md` sibling file.
2. `mmwstack/skills/create-skill/SKILL.md` (75 lines of directory layout, YAML limits, prose advice, and a 500-line cap overlapping `writing-for-agents`).
3. `mmwstack/skills/mmw-mode/playbooks/authoring-a-skill.md` (12 lines, whose line 10 `Tell it to do the thing and skip the reason` directly contradicted `writing-for-agents/SKILL.md` line 91 `Keep load-bearing why explanations`).
4. `mmwstack/skills/correct/references/skill-evolution.md` (which owned the four-layer restructuring order for colliding skill rules and duplicated editable-destination rules).
5. `mmwstack/skills/automate-me/SKILL.md` (a personal `-mode` generator unused in this workflow because owner preferences live in Home Repo `AGENTS.md` and `mmw-mode`).

Additionally, root `AGENTS.md` line 11 instructed agents to edit upstream `pstack` and Matt Pocock wording only surgically without naming an exception when legacy prompt constraints limit frontier models.

## Decision

1. **Make single-file `mmwstack/skills/writing-for-agents/SKILL.md` the sole skill authoring and optimization standard.**
   - Fold the 21-line `references/skill-mechanics.md` into `writing-for-agents/SKILL.md` (re-split into `references/` later only if post-standard-update branches earn the hop).
   - Move the four-layer restructuring rule (`## When rules collide`) and the editable-destination rule from `correct/references/skill-evolution.md` into `writing-for-agents/SKILL.md`, keeping `skill-evolution.md` focused on session transcript mining, six-month durability filtering, missed-trigger vs body triage, and operator approval.
   - Preserve two cross-host gotchas from `create-skill` (one-level-deep `references/` links; write only to authoritative editable sources, never plugin caches or managed built-ins) plus a one-line closing check (confirm YAML frontmatter parses and linked paths resolve in repos without `check-frontmatter.py`).
2. **Retire `automate-me`, `create-skill`, and `mmw-mode/playbooks/authoring-a-skill.md`.**
   - Delete all three directories/files and remove lingering references across `mmwstack`, docs, glossary, and `host-dispatch.test.ts`.
   - Enforce the retirement and single-file contract in `mmwstack/skills/mmw-mode/scripts/host-dispatch.test.ts`.
3. **Clarify the upstream-craft boundary in root `AGENTS.md`.**
   - Keep protecting upstream `pstack` and Matt Pocock craft and terminology as the default baseline so agents do not paraphrase by gut feel, while explicitly allowing overrides or deletions when frontier prompting standards or observed model behavior show a constraint limits reasoning breadth or depth.
   - Keep `mmwstack`-specific Mode/Playbook/Skill ownership tables and playbook templates in root `AGENTS.md` rather than coupling `writing-for-agents` to `mmwstack` internals.
4. **Stage principles and domain generators separately.**
   - Keep the four cross-cutting principle leaves (`write-for-where-it-is-read`, `encode-lessons-in-structure`, `subtract-before-you-add`, `guard-the-context-window`) in `principles/` for cross-task alignment during the next frontier-standard pass, and defer auditing verification generators and `eval.md` to the full-repo unhobbling pass.

## Considered options

- **Keep `create-skill` as a slim packaging shell and keep `authoring-a-skill.md` as a 4-line playbook.** Rejected because frontier models already internalize basic skill layout and YAML frontmatter, `scripts/check-frontmatter.py` mechanically checks frontmatter validity, and leaving thin wrappers preserves permanent catalog context load and a drawer where ad-hoc writing rules creep back in.
- **Repeal the upstream-craft rule in `AGENTS.md` altogether.** Rejected because upstream authors encode real craft and shared vocabulary; making upstream craft the default baseline with an explicit frontier-evidence override preserves that value without blocking removals.

## Consequences

- Agents writing or optimizing skills consult one authoritative file (`mmwstack/skills/writing-for-agents/SKILL.md`) with zero contradictory playbook rules.
- Always-loaded skill catalog drops two entries (`automate-me`, `create-skill`) and `mmw-mode` drops one playbook (`Authoring a skill`).
- The next pass (synthesizing 2026-06+ frontier prompting guides into `writing-for-agents`) now has a clean, conflict-free single landing surface.
