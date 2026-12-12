---
date: 2026-12-12
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1829
---

# Upgrade `writing-for-agents` with 2026 frontier prompting and harness standards

## Context

Following [ADR 0007](0007-consolidate-skill-authoring-into-writing-for-agents.md), `mmwstack/skills/writing-for-agents/SKILL.md` is the sole authoring and optimization standard for agent instruction carriers. We synthesized 22 official `>= 2026-06` prompting, context engineering, skill authoring, and agent harness guides from Anthropic (12), OpenAI (5), and Google (5) through blind parallel extraction and independent reverse-coverage audit (`352` atomic claims, zero prior exposure to `writing-for-agents`).

Comparing that standalone standard against `writing-for-agents/SKILL.md` and the four cross-cutting principle leaves exposed three targeted conflicts with upstream wording, missing unhobbling and Prompt-vs-Harness boundaries, and a need for a reusable audit checklist to drive subsequent full-repo `mmwstack` pruning.

## Decision

1. **Preserve upstream Matt/pstack craft by default, with three explicit frontier-evidence overrides in `writing-for-agents/SKILL.md`.**
   - **No-op pruning (`Pruning`)**: Keep sentence-level no-op deletion, but remove the recommendation to escalate weak wording into stronger emphasis words (`_relentless_`). Shouting boosters (`CRITICAL`, `MUST`, `IMPORTANT`, "be extra careful") act as uncalibrated secondary effort signals on frontier models, inflating tool calls and cost; tune effort parameters or verifiable completion criteria instead.
   - **Negation and caution pile-up (`Leading words`)**: Replace the legacy "don't think of an elephant" model with three frontier rules: positive framing and prompt-to-output style matching for target formats, concrete ban lists to override model defaults, and autonomous-versus-approval boundaries to prevent **caution pile-up** (high-adherence models obeying `never` and broad approval rules literally and stalling on safe work).
   - **Degrees of freedom (`Steps and completion criteria`)**: Add explicit **degrees of freedom** calibration before step rules so open tasks use goals, rationale, and binary completion criteria while low-freedom locked commands apply strictly to fragile operations.
2. **Adopt Option A (lean `SKILL.md` + one-hop `references/frontier-audit-checklist.md`), fulfilling ADR 0007's re-split bar.**
   - Keep `writing-for-agents/SKILL.md` concise for every authoring task, adding `## Unhobbling and boundaries` (legacy scaffolding removal, autonomy-vs-approval boundary, and Prompt-vs-Harness boundary) plus three `## Skill mechanics` items (`Gotchas` and trace-driven iteration, deterministic script craft, and single-agent-default delegation thresholds).
   - Place the full 10-item kill list (`K1` to `K10`), 8 context switches (`S1` to `S8`), and empirical before/after validation rules in `mmwstack/skills/writing-for-agents/references/frontier-audit-checklist.md`, loaded on demand via a single context pointer when auditing existing instructions or weighing model/effort tradeoffs.
3. **Align three cross-cutting principle leaves surgically.**
   - `encode-lessons-in-structure.md`: clarify prominence via placement and trigger conditions (`Gotchas` or conditional pointers, never shouting boosters) and concrete failure modes rather than few-shot tool scripts.
   - `subtract-before-you-add.md`: tie prompt simplification on model upgrades to `writing-for-agents`.
   - `guard-the-context-window.md`: add externalizing durable state to disk and pinning goals/invariants across lossy compaction.
4. **Keep harness implementation details and ephemeral single-model quirks out of `writing-for-agents`.**
   - Record only the boundary rule in prose; keep sandbox/CI/eval infrastructure in a separate backlog and keep single-model runtime quirks in model adapters.

## Considered options

- **Option B: Keep everything inline in a single ~230-line `SKILL.md`.** Rejected because every routine edit to an `AGENTS.md` or small skill would pay permanent context load for the full audit kill table and conditional switch matrix, violating `writing-for-agents`'s own progressive-disclosure and sprawl rules.

## Consequences

- `writing-for-agents/SKILL.md` remains concise for everyday writing while `references/frontier-audit-checklist.md` serves as the concrete inspection checklist for full-repo `mmwstack` unhobbling.
- The contract test in `mmwstack/skills/mmw-mode/scripts/host-dispatch.test.ts` enforces the new Option A structure and blocks regression back to `_relentless_` or `"Don't think of an elephant"`.
