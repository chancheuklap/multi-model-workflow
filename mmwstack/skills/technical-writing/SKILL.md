---
name: technical-writing
description: "Technical-writing standard for docs, RFCs, readmes, PRs, and commit messages."
---

# Technical writing

Apply [Reader and source](references/reader.md) per section. For engineering readers, write so a tired engineer understands on the first read. Apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md) and [principle-files-describe-the-present](../mmw-mode/references/principles/files-describe-the-present.md).

## Choose the passage

- Draft operator-facing prose in [Chinese](references/write-zh.md) by default. For Chinese labels, captions, names with long modifiers, mixed terms or paired translations, use the matching [language check](references/write-zh-bilingual.md). Use [English style](references/write-en.md) only for English passages.
- For a Chinese article, use [article examples](references/write-zh-article.md). For long-draft structure, use [structural review](references/long-form.md). For figures, use [visuals](references/visuals.md).
- For edits, see [editing guidance](references/editing.md) and, for Chinese revisions, [author examples](references/write-zh-editing.md). Use [revision review](references/revision-review.md) only when asked to compare versions.
- For actions and system states, apply [technical instructions](references/write-technical.md) in either language. For other ambiguous prose, consult just the [ambiguity catalog](references/write-technical.md#ambiguity-catalog) and [meaning check](references/reader.md#meaning-check). For literal steps or configuration explanations use [commands and navigation](references/write-product-localization.md).

## Pick the mode first (Diátaxis)

Use one mode per document, or per section when a required template serves multiple audiences. Split and link material that needs a different mode.

- **Tutorial: learning by doing.** Say what the learner will build. Every step produces a visible result, and you say what they should see. Explanation gets one clause and a link.
- **How-to: steps to a goal.** Solve the reader's problem. Assume competence. Action only. Allow forks. Name the guide by the task.
- **Reference: facts for lookup.** Only describe. Be dry, complete, and sure. Mirror the structure of the thing described.
- **Explanation: understanding and why.** One bounded topic. Give context: design decisions, history, constraints, alternatives. Opinion is allowed here and nowhere else.

Have a view in explanation.

## Procedures and layout

- Say what a named pattern means the first time.
- Use commands for required steps. Give the common case first. Put the warning or condition before the step it guards.
- In a procedure, avoid buzzwords and figurative language. Omit "please", "simply", "easy" and "quickly".
- Keep instructions and statements short enough to read in one pass. Split any sentence that stacks clauses or forces a reread.
- Link with words that say where the link goes.
- Headings carry the point. One h1 per page, no skipped levels.
- Numbered lists for sequences, bullets for unordered lists. Keep comparable items parallel.
- Code goes in code font. UI elements go in bold.

## English engineering prose

- Use sentence case for headings and serial commas in lists. Drop "etc.".
- Keep "the" and "a". Don't drop verbs, or the small words that show structure, such as "that". Repeat the article in a series when it prevents a misread.
- Use periods, not semicolons or em dashes. No slashes, and no "(s)". Make text in parentheses a full grammatical unit.
- Skip idioms, colloquialisms, Latin abbreviations, and metaphors.

## Voice and repo specifics

- Match every claim about existing or tested behavior to its verification evidence, and drop blanket disclaimers that do not change a reader's action.
- PR descriptions and commit messages are writing too. Use the applicable language, clarity and evidence rules without choosing a Diátaxis mode. A PR body is a briefing that a reviewer can read in under a minute. Do not paste verification logs, SHA lists, or metric tables. Link them.
- Product UI strings are not documentation. Use your product's copy guidelines for those.
- Write real paths. Make every count or tree claim true at the commit that lands it, and include the command that regenerates it.
