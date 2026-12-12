# Write for Where It Is Read

Classify every non-code output into its audience tier before writing so human visual and skimming rules stay out of agent contracts and dual-audience specs preserve full engineering depth.

- **Human-only** (chat replies, standalone HTML visuals, catch-ups, explanations, PR descriptions): minimize cognitive load and keep visual structure scannable. Standalone HTML visuals follow [big-pics-little-words](../../../big-pics-little-words/SKILL.md).
- **Dual-audience** (`spec`): separate a `<= 25` non-empty-line Owner Decision Brief above `---` (following [principle-everything-at-hand](everything-at-hand.md)) from the full, unthinned engineering contract below `---`. Never auto-generate a redundant spec-restating HTML page.
- **Agent-only execution and research artifacts** (`plan`, `execution ticket`, saved `research` reports, `GLOSSARY.md`, ADRs, commit messages): optimize for technical precision and completeness per [technical-writing](../../../technical-writing/SKILL.md); do not thin them for human skimming or add decorative diagrams.
- **Agent-only persistent instruction carriers** (skills, `AGENTS.md`, `CLAUDE.md`, `principle` leaf references, pointer-reached agent docs): write per [writing-for-agents](../../../writing-for-agents/SKILL.md) so rules drive future decisions without bloat.

**The test:** Does this output obey the structural boundary of its audience tier without thinning an agent contract or dumping raw engineering bulk into a human brief?

Apply [principle-self-explanatory](self-explanatory.md) across all four tiers for zero-context, zero-translation clarity. Distinct from [technical-writing](../../../technical-writing/SKILL.md), which shapes sentences within technical documents.
