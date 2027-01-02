---
name: deslop
description: Remove AI-generated code slop and clean up code style
---

# Remove AI code slop

Check the diff against the caller-specified scope or current base branch (default `main`) and remove AI-generated slop introduced in the branch.

## Focus Areas

- Defensive checks or try/catch blocks that are abnormal for trusted code paths ([principle-boundary-discipline](../mmw-mode/references/principles/boundary-discipline.md), [principle-subtract-before-you-add](../mmw-mode/references/principles/subtract-before-you-add.md))
- Casts to `any` used only to bypass type issues
- Deeply nested code that should be simplified with early returns ([principle-minimize-reader-load](../mmw-mode/references/principles/minimize-reader-load.md))
- Other patterns inconsistent with the file and surrounding codebase

## Guardrails

- Keep behavior unchanged unless fixing a clear bug within the authorized scope. Report unrelated defects separately.
- Prefer minimal, focused edits over broad rewrites.
- Keep the final summary concise (1-3 sentences).
