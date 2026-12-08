# Write for Where It Is Read

A person may read the result in this conversation or on a web page. A model may start with an empty context. A shell may show one truncated line.

**Pattern:** before you write, classify the output into its audience tier and write for what that reader can see and must do:

- **Human-only** (chat replies, standalone HTML visuals, catch-ups, explanations, PR descriptions): minimize extraneous cognitive load using [unslop](../../../unslop/SKILL.md), [principle-anchor-every-reference](anchor-every-reference.md), and [principle-explain-the-number](explain-the-number.md) when citing metrics. Visuals also use [big-pics-little-words](../../../big-pics-little-words/SKILL.md) and [principle-everything-at-hand](everything-at-hand.md); PR descriptions also use [technical-writing](../../../technical-writing/SKILL.md).
- **Dual-audience** (`spec`): separate a `<= 25` non-empty-line Owner Decision Brief above `---` (using [principle-everything-at-hand](everything-at-hand.md)) from the full, unthinned engineering contract below `---` using [technical-writing](../../../technical-writing/SKILL.md), [unslop](../../../unslop/SKILL.md), [principle-baseline-is-the-contract](baseline-is-the-contract.md), [principle-anchor-every-reference](anchor-every-reference.md), and [principle-files-describe-the-present](files-describe-the-present.md). Never auto-generate a redundant spec-restating HTML page.
- **Agent-only execution and research artifacts** (`plan`, `execution ticket`, saved `research` reports, `GLOSSARY.md`, ADRs, commit messages): optimize for zero-context technical precision using [technical-writing](../../../technical-writing/SKILL.md), [unslop](../../../unslop/SKILL.md), [principle-anchor-every-reference](anchor-every-reference.md), and [principle-baseline-is-the-contract](baseline-is-the-contract.md) or [principle-files-describe-the-present](files-describe-the-present.md). Skip [principle-everything-at-hand](everything-at-hand.md) human visual aids and skip [writing-for-agents](../../../writing-for-agents/SKILL.md).
- **Agent-only persistent instruction carriers** (skills, `AGENTS.md`, `CLAUDE.md`, `principle` leaf references, pointer-reached agent docs): use [writing-for-agents](../../../writing-for-agents/SKILL.md), [unslop](../../../unslop/SKILL.md), and [principle-files-describe-the-present](files-describe-the-present.md), plus [create-skill](../../../create-skill/SKILL.md) when the document is a skill.

**The test:** a thing that only makes sense from where you sit has not been built yet.

Distinct from [technical-writing](../../../technical-writing/SKILL.md), which shapes sentences. This decides the reader tier and visibility boundary before any sentence.
