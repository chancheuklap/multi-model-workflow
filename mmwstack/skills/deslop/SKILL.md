---
name: deslop
description: Remove unnecessary code and local style inconsistencies introduced in the authorized diff
---

# Remove code slop

Check the authorized diff against its base branch (default `main`) and remove unnecessary code introduced by the change.

## Focus Areas

- Defensive checks or try/catch blocks that are abnormal for trusted code paths ([principle-boundary-discipline](../mmw-mode/references/principles/boundary-discipline.md), [principle-subtract-before-you-add](../mmw-mode/references/principles/subtract-before-you-add.md))
- Casts to `any` used only to bypass type issues
- Deeply nested code that should be simplified with early returns ([principle-minimize-reader-load](../mmw-mode/references/principles/minimize-reader-load.md))
- New code that duplicates a neighboring implementation or departs from an established local idiom without a reason

## Guardrails

- Keep behavior unchanged except to fix a clear bug within the authorized scope. Report unrelated defects separately.
- Prefer minimal, focused edits over broad rewrites.
- Keep the final summary concise (1-3 sentences).
