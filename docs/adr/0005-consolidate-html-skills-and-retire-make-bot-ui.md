---
date: 2026-12-04
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1781
---

# Consolidate 7 HTML skills into `big-pics-little-words` and retire `make-bot-ui`

## Context

`mmwstack` previously shipped 7 skills imported from `plannotator/effective-html` (`big-pics-little-words`, `html` plus 5 reference files, `design-artifact`, `html-diagram`, `html-plan`, `html-prototype`, and `html-wireframe` totaling `53.8 KB` across 19 files) plus `make-bot-ui` from upstream `pstack`.

Auditing the suite against official Gemini 4 Carbon and Neon documentation, Antigravity's 20,000-token customization budget and skill-trimming rules, and visual screenshots of 12 real archived HTML artifacts across all 6 Home Repo portfolio purposes surfaced three structural failures:

1. **Obsolete boilerplate and budget waste.** Roughly 80% of the 7-skill suite coached older models on semantic HTML, pre-coding prose planning rituals, and boutique-agency art direction that Gemini 4 already handles natively (or that `gemini-frontend-design` covers for commercial web UIs), while occupying 7 customization-budget slots and loading 20 to 30 KB across 3 to 4 chained files per HTML turn.
2. **Premise conflicts with operator reading requirements.** Upstream rules forbidding house layouts, restricting diagrams to minimal models, omitting legends by default, and pooling attention notes at the top forced defensive override patches across 6 files, while real outputs still exhibited top summary bloat, card grids masquerading as flowcharts, rainbow-cipher legends, folded tabs, and excessive metadata pills.
3. **Unused Grok Bot UI skill.** `make-bot-ui` serves no workflow in the operator's repositories and adds dead index entries across `mmw-help`, `README.md`, guides, and glossaries.

## Decision

1. **Consolidate all general standalone HTML rules into one self-contained `big-pics-little-words/SKILL.md` (`66 lines / 12.5 KB`).** Retire and delete `html` (and its 5 reference files), `design-artifact`, `html-diagram`, `html-plan`, `html-prototype`, and `html-wireframe`.
2. **Encode operator-verified HTML guardrails without constraining Gemini 4's diagram freedom.** The single `big-pics-little-words` skill carries open-ended canonical diagram grammar selection, intuitive channel-separated visual encoding, truthful adaptive legends, continuous vertical flow with zero `<details>` collapse or tab pagination (narrowly permitting a wireframe layout switcher only when 2 to 3 full-page wireframes cannot sit side by side), portrait-desktop readability around 900 to 1080 pixels, bite-sized non-duplicate summary cards, restrained status badges, automatic dual light and dark theme tokens with no in-page toggle button, OS temp-directory staging, built-in browser preview over non-annotatable viewers, and portfolio archiving or cross-link handoff.
3. **Retire and delete `make-bot-ui`** along with its `mmw-help`, `README.md`, `09-make-it-yours.md`, and `design-and-presentation/GLOSSARY.md` entries.
4. **Update `check-output.mjs` (`--kind html`)** so small inline UI icon SVGs (`aria-hidden="true"` or dimensions `<= 48px` with no diagram text or arrow markers) do not trigger `html:svg_without_legend`, while diagram-sized SVGs without a legend still fail.
5. **Supersede the HTML delegation clause of [ADR 0001](0001-single-entry-routing-to-protect-operator-attention.md).** Future upstream `pstack` or `plannotator/effective-html` syncs must not re-import the 6 retired HTML skills or `make-bot-ui`.

## Considered options

- **Keep the 7-skill router and keep patching upstream wording.** Preserves upstream file structure, but retains 6 redundant skill slots, 3-file serial loading per HTML turn, and ongoing conflicts between agency-editorial prose and operator reading needs. Rejected.
- **Install an external 2026 HTML or diagram skill (`archify`, `answer-me-with-html`, `visual-explainer`, `diagram-design`).** Audited source `SKILL.md` files for top external candidates; each locks output behind proprietary JSON or Markdown compilers, custom CSS kits, external CDNs, competing annotation viewers, or `SKILL.md` bodies exceeding Antigravity's 24 KB preload limit. Rejected (only framework-free visual-clarity axioms were distilled into `big-pics-little-words`).
- **Consolidate into one sharp `big-pics-little-words` skill and retire `make-bot-ui` (chosen).** Cuts HTML skill footprint by 77%, frees 7 customization slots, keeps `sync-html-artifact` and `gemini-frontend-design` cleanly separated by responsibility, and eliminates cross-file rule contradictions.

## Consequences

- `mmwstack` removes 7 top-level skill directories (`html`, `design-artifact`, `html-diagram`, `html-plan`, `html-prototype`, `html-wireframe`, `make-bot-ui`), leaving `big-pics-little-words` as the sole general standalone **HTML artifact** skill.
- `ketchup`, `mmw-help`, `improve-codebase-architecture`, `mmwstack/README.md`, `design-and-presentation/GLOSSARY.md`, and `AGENTS.md` point directly to `big-pics-little-words`.
- Installing this release into the Home Repo deletes the 7 retired skill directories from `~/.agents/skills/` and updates `sync-html-artifact`'s taxonomy reference and test accordingly.
