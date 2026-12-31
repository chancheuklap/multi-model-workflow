---
name: technical-writing
description: "Technical-writing standard for docs, RFCs, readmes, PRs, and commit messages."
---

# Technical writing

Apply [READER.md](READER.md) per section. For engineering readers, write so a tired engineer understands on the first read. Call the Skill tool with "principle" and apply **Self-Explanatory** and **Files Describe the Present**.

## Choose the passage

- Draft operator-facing prose in Chinese by default using [WRITE-ZH.md](WRITE-ZH.md). For Chinese labels, captions, names with long modifiers, mixed terms or paired translations, use the matching language check in [WRITE-ZH-BILINGUAL.md](WRITE-ZH-BILINGUAL.md). Use [WRITE-EN.md](WRITE-EN.md) only for English passages.
- For a Chinese article, use the examples in [WRITE-ZH-ARTICLE.md](WRITE-ZH-ARTICLE.md). For long-draft structure, use [LONG-FORM.md](LONG-FORM.md). For figures, use [VISUALS.md](VISUALS.md).
- For edits, see [EDITING.md](EDITING.md) and, for Chinese revisions, the author examples in [WRITE-ZH-EDITING.md](WRITE-ZH-EDITING.md). Use [REVISION-REVIEW.md](REVISION-REVIEW.md) only when asked to compare versions.
- For actions and system states, apply [WRITE-TECHNICAL.md](WRITE-TECHNICAL.md) in either language. For other ambiguous prose, consult just the ambiguity catalog in [WRITE-TECHNICAL.md](WRITE-TECHNICAL.md#ambiguity-catalog) and meaning check in [READER.md](READER.md#meaning-check). For literal steps or configuration explanations use [WRITE-PRODUCT-LOCALIZATION.md](WRITE-PRODUCT-LOCALIZATION.md).

## Procedures and layout

- Use commands for required steps. Give the common case first. Put the warning or condition before the step it guards.
- Keep instructions and statements short enough to read in one pass.
- Link with words that say where the link goes.
- Headings carry the point. One h1 per page, no skipped levels.
- Numbered lists for sequences, bullets for unordered lists. Keep comparable items parallel.

## Voice and repo specifics

- Match every claim about existing or tested behavior to its verification evidence, and drop blanket disclaimers that do not change a reader's action.
- PR descriptions and commit messages are writing too. Use the applicable language, clarity and evidence rules. A PR body is a briefing that a reviewer can read in under a minute. Do not paste verification logs, SHA lists, or metric tables. Link them.
- Product UI strings are not documentation. Use your product's copy guidelines for those.
- Write real paths. Make every count or tree claim true at the commit that lands it. In engineering records, include the command that regenerates it. In operator reports, cite the source and specify the scope of the count or tree.
