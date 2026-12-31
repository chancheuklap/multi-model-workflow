---
name: technical-writing
description: "Draft, edit or review docs, RFCs, readmes, specs, tickets, reports, PRs and commit messages."
---

# Technical writing

- Outcome: prose preserves the author's intent while sounding natural for its audience and surface.
- Evidence: supplied text, target audience, project style references, current release/product state, and requested language.

## Reader and source

For new operator-facing material, write directly in Chinese unless the requested language or the destination specifies otherwise. Lead an operator report with the outcome. Edit existing text in its own language unless translating. Choose the language per passage, even when the sources, prompts or names use another language.

1. Use the caller's audience and format for each section. Apply the operator's reading preferences to their sections. Keep required fields, accepted wording, literal examples, interface labels, identifiers and commands intact. Keep the full engineering contract, including repetitions needed for independent handoffs. Reviewers use the writing rules as criteria within their assigned scope and report discrepancies to the author.
2. **Lock audience**: ask only if audience cannot be inferred from the text.

For engineering readers, write so a tired engineer understands on the first read. Apply **Self-Explanatory** and **Files Describe the Present**. Call the Skill tool with "principle" for any missing rule.

## Select references

Choose all matching references for the whole deliverable or ticket batch. Read each file in full and reuse it across sections. If output is truncated, retrieve the missing material separately.

| Text in scope | Reference |
| --- | --- |
| Chinese prose, labels, captions, long modifiers or mixed terms | [Chinese writing and terminology](WRITE-ZH.md) |
| English prose and captions beyond fixed fields, names and identifiers | [English style](WRITE-EN.md) |
| Compare a Chinese–English translation pair | [Translation equivalence](WRITE-ZH-BILINGUAL.md) plus both prose guides |

| Additional work | Reference |
| --- | --- |
| Specs, execution tickets, ambiguity scans, or passages about actions, states, errors, permissions or competing readings | [Technical instructions and ambiguity catalog](WRITE-TECHNICAL.md) |
| Literal steps, commands, configuration or menu paths | [Commands and paths](COMMANDS-AND-PATHS.md) |
| Free-form Chinese article | [Article style](WRITE-ZH-ARTICLE.md) |
| Edit existing prose | [Editing](EDITING.md) |
| Edit Chinese prose | [Chinese revisions](WRITE-ZH-EDITING.md) |
| Assess or revise a long draft’s structure | [Structural review](LONG-FORM.md) |
| Compare an original and its revision | [Revision review](REVISION-REVIEW.md) |

Review alone does not trigger editing. Length alone does not trigger structural work.

## Core Stance

Use the reference catalogs to recognize AI taste, not as checklists to run top to bottom.

- **Over-editing equals under-editing**: leave clear, natural sentences alone. Polish mainly by subtraction (repetition, summary-tone, restated conclusions).
- **Meaning first, style second**: never sacrifice meaning, legitimate product/licensing/risk disclosures, or verbatim attributed quotes/testimonials for style (distinguish any paraphrase from a verbatim quote).

## Meaning Check

Compare the edited passage with its source at the decisions a reader can make: who acts on what, under which conditions, in which order, with which permission or obligation, and with what stated result. Preserve values, units, ranges, exceptions, uncertainty, and literal interface strings wherever present. If either version allows an action or interpretation that the other excludes, resolve the difference before delivery. Do not add missing facts merely to fill these categories: "supports multiple providers" does not imply "keeps all data on your device", and a warning is not an unstated recovery procedure.

Punctuation and pattern checks cover only their implemented syntax; a clean result does not establish meaning preservation. A synonym match or long sentence is a reason to read the context, not an editing command.

## Titles and headings

State what the whole document or section covers, or the conclusion its evidence supports. Keep questions in the body, even when written without a question mark. If the outcome is open, name the topic and scope.

Read the outline on its own, then compare each heading with the text it introduces. A heading that describes only one example misses the rest of the section.

## Captions and short labels

Keep captions and alternative text consistent with the figure and the claims in the surrounding text.

Use the length guidance for constrained slots with a previously accepted example. Check meaning whenever you shorten a label.

- **Shorter than the first draft wants to be**: match previously accepted length and derive budgets from physical limits (fold lines, single-line slots) up front.

- **Meaning lost in a copy cut:** Judge what the remaining text implies, not just whether words repeat a heading. Keep guarantees, scope and limits when removing them changes that implication; clearer wording can be the right edit without shortening.

## Procedures and layout

- Use commands for required steps. Give the common case first. Put the warning or condition before the step it guards.
- Keep instructions and statements short enough to read in one pass.
- Link with words that say where the link goes.
- Headings carry the point. One h1 per page, no skipped levels.
- Numbered lists for sequences, bullets for unordered lists. Keep comparable items parallel.

## Voice and repo specifics

- Match every claim about existing or tested behavior to its verification evidence, and drop blanket disclaimers that do not change a reader's action.
- **Artifact-grounded claims**: base launch, release, product-page, and reply claims on live shipping artifacts, screenshots, or changelogs, never stale memory or plans; do not turn concrete product evidence into generic marketing copy, and compare the draft against the shipping artifact until both agree.
- PR descriptions and commit messages are writing too. Use the applicable language, clarity and evidence rules. A PR body is a briefing that a reviewer can read in under a minute. Do not paste verification logs, SHA lists, or metric tables. Link them.
- Product UI strings are not documentation. Use your product's copy guidelines for those.
- Write real paths. Make every count or tree claim true at the commit that lands it. In engineering records, include the command that regenerates it. In operator reports, cite the source and specify the scope of the count or tree.
