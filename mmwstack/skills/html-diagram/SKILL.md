---
name: html-diagram
description: "Standalone HTML diagrams. Routed via html or explicit invoke only. Never auto-trigger."
---

# HTML Diagram

Before shaping the artifact, use [principle-write-for-where-it-is-read](../mmw-mode/references/principles/write-for-where-it-is-read.md), [principle-everything-at-hand](../mmw-mode/references/principles/everything-at-hand.md), and [principle-anchor-every-reference](../mmw-mode/references/principles/anchor-every-reference.md).

Build the visual model that makes the relationship easier to understand than prose alone. Match the notation and visual language to the user's project and subject. Do not force every topic into the same SVG boxes and arrows.

## Choose the right model

When describing supplied files or an existing system, use [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md) before deciding what the artifact says.

When working from approved wording, decisions, or designs, use [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md) before changing their presentation.

Identify the question the reader should answer, then select the form:

- topology for components and connections;
- sequence for ordered messages over time;
- process for steps, branches, and handoffs;
- state for transitions and conditions;
- hierarchy for containment or ownership;
- timeline for change over time;
- matrix for repeated relationships;
- quantitative view when magnitude matters.

Before interpreting or presenting measured results or numerical comparisons, use [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md) for the numbers.

Decide what must remain visible together and what can be revealed on demand. Use a simpler form when it carries the same meaning.

## Choose the rendering method

Use HTML and CSS, SVG, Canvas, or WebGL according to the information and scale. Do not use SVG merely because the output is a diagram.

- Keep labels, grouping, direction, and connectors legible before adding interaction. Apply [unslop](../unslop/SKILL.md) to newly written copy.
- Use stable node positions when readers must compare states or steps.
- Keep edge crossings and ambiguous arrowheads to a minimum.
- Put intentionally broad canvases in a contained pan or scroll region.

Add sequencing, filtering, path tracing, pan and zoom, or animation only when it helps answer the stated question. Keep overlays dismissible, controls keyboard-accessible, and motion compatible with `prefers-reduced-motion`.

When [design-artifact](../design-artifact/SKILL.md) is available, use [design-artifact](../design-artifact/SKILL.md) for
the diagram's surrounding composition and visual register. Keep the chosen
diagram grammar, label legibility, and relationships authoritative over
decorative treatment.

## Build and verify

Deliver one self-contained HTML file with essential CSS and JavaScript inline. Require no build step or external service. Use accessible text alternatives and keep important meaning available without animation or color alone.

Inspect the result at wide and narrow widths. Check label collisions, clipped nodes, edge routing, reading order, keyboard operation, overflow, and every interactive state.

Show the HTML to the user and link the file. Include the diagram form chosen, and the main simplifications or assumptions.
