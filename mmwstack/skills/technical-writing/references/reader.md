# Reader and source

For new operator-facing material, write directly in Chinese unless the requested language or the destination specifies otherwise. Lead an operator report with the outcome. Edit existing text in its own language unless translating. Choose the language per passage, even when the sources, prompts or names use another language.

Use the caller's audience and format for each section. Apply the operator's reading preferences to their sections. Keep required fields, accepted wording, literal examples, interface labels, identifiers and commands intact. Keep the full engineering contract, including repetitions needed for independent handoffs. Reviewers use the writing rules as criteria within their assigned scope and report discrepancies to the author.

## Audience and evidence

- Outcome: prose preserves the author's intent while sounding natural for its audience and surface.
- Evidence: supplied text, target audience, project style references, current release/product state, and requested language.

## Pre-flight

Use step 1 for batch edits. Reviewers flag missing context in their report.

1. **Freeze batch scope**: for "latest N" or multi-file batches, lock the exact set and language mirrors and account for each as edited, unchanged (with reason), or unavailable.
2. **Lock audience**: ask only if audience cannot be inferred from the text.

## Core Stance

Use the reference catalogs to recognize AI taste, not as checklists to run top to bottom.

- **Over-editing equals under-editing**: leave clear, natural sentences alone. Polish mainly by subtraction (repetition, summary-tone, restated conclusions).
- **Keep the speaker**: preserve authentic colloquialisms, cadence, emotional intensity, personal convictions, and established series branding (deliberate authorial or genre choices take precedence over defaults; do not require external evidence for a feeling or flatten it into a neutral observation); strip synthetic PR buzzwords and translationese. When uncertain whether a line is real voice or stock rhetoric, keep it. Never invent emotion or turn "what I did" into "what you must do."
- **Match the smell, not the string**: banned-phrase lists are examples, not find-and-replace. Check source material before flagging the author's wording; when restoring copy from git/source, trace to the nearest clean version and restore verbatim rather than picking an older/shorter version or rewriting unrelated paragraphs.
- **Meaning first, style second**: never sacrifice meaning, legitimate product/licensing/risk disclosures, or verbatim attributed quotes/testimonials for style (distinguish any paraphrase from a verbatim quote).

### Claims about a shipped product

- **Artifact-grounded claims**: base launch, release, product-page, and reply claims on live shipping artifacts, screenshots, or changelogs, never stale memory or plans; do not turn concrete product evidence into generic marketing copy, and compare the draft against the shipping artifact until both agree.

## Meaning Check

Compare the edited passage with its source at the decisions a reader can make: who acts on what, under which conditions, in which order, with which permission or obligation, and with what stated result. Preserve values, units, ranges, exceptions, uncertainty, and literal interface strings wherever present. If either version allows an action or interpretation that the other excludes, resolve the difference before delivery. Do not add missing facts merely to fill these categories: "supports multiple providers" does not imply "keeps all data on your device", and a warning is not an unstated recovery procedure.

Punctuation and pattern checks cover only their implemented syntax; a clean result does not establish meaning preservation. A synonym match or long sentence is a reason to read the context, not an editing command.
