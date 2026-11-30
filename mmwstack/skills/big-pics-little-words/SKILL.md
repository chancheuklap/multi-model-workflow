---
name: big-pics-little-words
description: "Sole implicit entry for standalone HTML artifacts and visual explanations (diagrams, plans, reports, wireframes, mockups, prototypes). Not for app code or specialized skill HTML."
---

Standalone HTML artifacts are **Human-only** outputs: apply [unslop](../unslop/SKILL.md) directly to all visible copy and skip `technical-writing` and `writing-for-agents`. Before shaping the artifact, use [principle-write-for-where-it-is-read](../mmw-mode/references/principles/write-for-where-it-is-read.md), [principle-everything-at-hand](../mmw-mode/references/principles/everything-at-hand.md), and [principle-anchor-every-reference](../mmw-mode/references/principles/anchor-every-reference.md).

When describing supplied files or an existing system, use [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md) before deciding what the artifact says.

When working from approved wording, decisions, or designs, use [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md) before changing their presentation.

Before interpreting or presenting measured results or numerical comparisons, use [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md) for the numbers.

## Visual craft

Show the subject with large, legible visuals and only the plain words needed to understand the details. Avoid jargon and explain as if the viewer is new here.

- **Flowcharts and logic.** Draw steps, branches, or parts as rich flowcharts with detailed, light-tinted nodes and distinct shapes, borders, and line styles per kind and state. Keep rows to at most 4 or 5 nodes so the chart reads clearly unzoomed.
- **Legends.** Above any multi-style HTML or SVG diagram, place a one-row horizontal inline-flex legend of miniature swatches, short line segments, and labels. Never build a legend from dummy nodes or a table.
- **Review pages.** A page the user reviews repeatedly keeps the skeleton that [html](../html/SKILL.md#review-pages) sets.
- **Imagery.** Use real-world pictures, icons, or visuals selectively when they add clarity. Avoid lazy decorative filler.

## Build and deliver

Open and follow [html](../html/SKILL.md) to route to the narrowest specialist (`html-diagram`, `html-plan`, `html-wireframe`, `html-prototype`, `design-artifact`) and build one self-contained `.html` file. Leave specialized-format HTML owned by another skill (such as `make-bot-ui` or `improve-codebase-architecture`'s report scaffold) to that skill.

Write a newly generated, unsaved HTML artifact to the OS temp directory and open it in the host's built-in browser when available so the operator can inspect and annotate it directly. Ask whether to archive it on first generation; if an archive skill is installed (such as `sync-html-artifact`), invoke it once approved and update the saved entry on later iterations without asking again.
