---
date: 2026-12-13
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1858
---

# Consolidate clarity rules into `principle-self-explanatory` and elevate domain leading words

## Context

An audit of `mmwstack` and the Home Repo exposed two root causes behind agents still emitting dangling pronouns, unexpanded shorthand, hidden premises, and abstract status summaries:

1. **Fragmented rules and pointer burial.** Clarity rules were split across four overlapping Meta principles (`anchor-every-reference`, `write-for-where-it-is-read`, `everything-at-hand`, `files-describe-the-present`) plus twelve downstream skills and playbooks. `anchor-every-reference` lived three hops behind `principles-index.md`, its narrow name only recruited citation/naming priors while missing abstract nominalizations ("fixed race condition, optimized cache invalidation"), and `mmw-mode/SKILL.md` attached `(no em dashes or connector colons)` to `unslop`, causing routine replies to skip reading `unslop/SKILL.md`.
2. **Under-specified `Leading words` in `writing-for-agents`.** `writing-for-agents/SKILL.md` illustrated `leading words` solely with informal metaphors (`_tight_`, `_red_`, `_fog of war_`, `_tracer bullets_`), omitted established disciplinary terms as pretraining knowledge pointers, did not link `reframe`, and `skill-authoring/GLOSSARY.md` did not define `Leading word`.

## Decision

1. **Replace `principle-anchor-every-reference` with `principle-self-explanatory` as the single source of truth for zero-context, zero-translation clarity.**
   - Delete `mmwstack/skills/mmw-mode/references/principles/anchor-every-reference.md` and create `self-explanatory.md`, keeping total principles at 26 (22 indexed in `principles-index.md`).
   - Anchor the leaf body on established linguistic and technical-writing leading words (`decontextualized` / `self-contained`, `exophoric reference`, `unanchored anaphora`, `abstract nominalization` -> `actor + trigger/action + observable outcome`) paired with 3-to-5-word concrete examples and two compact contrast pairs, plus zero-session-context durability for distilled rules and skills.
   - Promote `principle-self-explanatory` directly into `mmw-mode/SKILL.md#writing-the-reply` and remove the misleading `(no em dashes or connector colons)` parenthetical on `unslop`.
2. **Keep the four Meta writing principles strictly orthogonal rather than merging them.**
   - `self-explanatory` governs semantic clarity across all four audience tiers.
   - `write-for-where-it-is-read` governs audience-tier structural boundaries and non-thinning contracts (removing its duplicated self-containedness prose).
   - `everything-at-hand` governs 2D spatial/visual co-location on human-only pages and Owner Decision Briefs (forbidden on agent-only artifacts; removing its duplicated chat-memory prose).
   - `files-describe-the-present` governs keeping durable files free of diff history (inapplicable to change reports, PRs, commits, and ADRs).
   - Merging principles with mutually exclusive applicability boundaries would create rule collisions (`K1` in `frontier-audit-checklist.md`) and leak human visual rules into agent-only artifacts.
3. **Prune scattered duplicate clarity prose across callers and enforce retired-name hygiene.**
   - Rewire all callers of `anchor-every-reference` to `principle-self-explanatory`, strip duplicated inline clarity clauses from `unslop`, `technical-writing`, `ketchup`, `teach`, `big-pics-little-words`, `opening-a-pr`, and `ambiguity-scan` (`spec`, `plan`, `ticket`), and align `bug-fix.md` reply slots.
   - Add `anchor-every-reference` to `retiredPatterns` in `host-dispatch.test.ts` and extend `UNANCHORED_BACKREF` in `check-output.mjs` for common Chinese unanchored back-references (`如前所述`, `前面提到的`, `上面说的`).
4. **Upgrade `writing-for-agents` `## Leading words` and `skill-authoring/GLOSSARY.md`.**
   - Prioritize established disciplinary and project glossary terms as Tier-1 pretraining knowledge pointers ahead of coined/metaphorical shorthand, link `reframe/SKILL.md`, add zero-session-context self-explanatory and leading-word checks to `Closing check`, and formally define `Leading word` and `Self-explanatory output` in `skill-authoring/GLOSSARY.md`.

## Considered options

- **Option A: Keep `anchor-every-reference` and patch clarity guidance inline across `AGENTS.md`, `unslop`, `bug-fix`, and `writing-for-agents`.** Rejected because it deepens rule scattering across multiple files instead of converging on one editable source of truth.
- **Option B: Merge all four Meta writing principles (`self-explanatory`, `write-for-where-it-is-read`, `everything-at-hand`, `files-describe-the-present`) into one file.** Rejected because `files-describe-the-present` conflicts with change reports/PRs and `everything-at-hand` is explicitly forbidden on agent-only artifacts.
- **Option C: Consolidate semantic clarity into `principle-self-explanatory`, keep all four Meta writing principles strictly orthogonal, promote Hop-0/Hop-1 pointers, and upgrade `Leading words` (chosen).**

## Consequences

- Future iterations to zero-context clarity or anti-abstraction rules happen in one file (`self-explanatory.md`).
- Every `mmw-mode` reply sees `principle-self-explanatory` at Hop 1 without opening `principles-index.md`, and `host-dispatch.test.ts` blocks regressions to `anchor-every-reference`.
- After merging into `dev` and `main` and reinstalling into the Home Repo, `~/.agents/AGENTS.md` consolidates its duplicate back-reference and terminology lines into one direct bilingual pointer (`self-explanatory` / 自明性) to the installed principle.
