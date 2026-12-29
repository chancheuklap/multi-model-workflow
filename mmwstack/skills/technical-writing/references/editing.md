# Editing existing prose

## Batch edits

1. **Freeze batch scope**: for "latest N" or multi-file batches, lock the exact set and language mirrors and account for each as edited, unchanged (with reason), or unavailable.

## Authorized line edits

Strip AI patterns from prose and rewrite it to sound human. Do not improve vocabulary; remove the performance of improvement.

- **Keep the speaker**: preserve authentic colloquialisms, cadence, emotional intensity, personal convictions, and established series branding (deliberate authorial or genre choices take precedence over defaults; do not require external evidence for a feeling or flatten it into a neutral observation); strip synthetic PR buzzwords and translationese. When uncertain whether a line is real voice or stock rhetoric, keep it. Never invent emotion or turn "what I did" into "what you must do."
- **Match the smell, not the string**: banned-phrase lists are examples, not find-and-replace. Check source material before flagging the author's wording; when restoring copy from git/source, trace to the nearest clean version and restore verbatim rather than picking an older/shorter version or rewriting unrelated paragraphs.

## Gotchas

| What happened | Rule |
|---|---|
| Fixed only the one word flagged as "not my voice" | Sweep the whole text for the same smell class and register |
| Copy-fix batch broke fixed-width fit or restored old defects | Re-review the fix diff on rewritten paragraphs; flag defects in restored text instead of silently re-editing |
