---
name: big-pics-little-words
description: "Standalone HTML artifacts for visual explanations, diagrams, comparisons, plans, wireframes, mockups, and interactive prototypes. Not for product web UIs, app code, or skill-owned HTML."
---

# Big pics, little words

Use this skill when creating or revising a standalone **HTML artifact** for the operator to understand a subject, compare options, review a plan, or evaluate a UI decision in one view.

## Audience and grounding

HTML artifacts are **Human-only** outputs. Apply [unslop](../unslop/SKILL.md) to all visible copy, and skip `technical-writing` and `writing-for-agents`.

Before shaping the artifact, apply [principle-write-for-where-it-is-read](../mmw-mode/references/principles/write-for-where-it-is-read.md), [principle-everything-at-hand](../mmw-mode/references/principles/everything-at-hand.md), and [principle-anchor-every-reference](../mmw-mode/references/principles/anchor-every-reference.md).

Apply each conditional principle when its trigger holds:
- For existing files or systems, apply [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md) before stating what the artifact claims.
- For approved wording, decisions, or designs, apply [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md) to preserve exact terms and commitments.
- For measured results or numerical comparisons, apply [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md) before charting or summarizing numbers.

Leave specialized HTML owned by another skill or playbook, such as `improve-codebase-architecture`, to that workflow.

## Visual grammar and legends

Choose the rendering medium, whether HTML and CSS layout, inline SVG, or Canvas, that best fits the **review question**. Keep visual styling calm, restrained, and consistent across artifacts, while letting the right diagram grammar and information structure drive each section instead of forcing identical card templates.

- **Choose a canonical diagram grammar first.** Before drawing, pick the established diagram form that matches the structure the operator needs to see, such as a flowchart or activity diagram for steps and branches, a sequence diagram for ordered actor calls, a state machine for lifecycles, a topology or architecture map for components and boundaries, a tree or mind map for hierarchy, a Sankey or data-flow diagram for volume and movement, a timeline or waterfall for time, or any other standard notation that fits better. Let structure carry the argument. If removing the text leaves only an arbitrary grid of boxes, choose a more expressive diagram grammar, and never disguise a plain text card grid as a flowchart.
- **Design a small, intuitive visual vocabulary before drawing.** Decide how many kinds of elements, relationships, boundaries, or states genuinely need distinction, and keep that set small enough to read at a glance without memorizing a cipher. Assign one consistent visual channel per dimension:
  - Use established shapes for element roles, such as stadium terminals and decision diamonds in flowcharts, cylinders for stores, or dashed frames for boundaries, rather than arbitrary decorative shapes.
  - Use line styles and arrowheads for relationship kinds, such as solid for primary or synchronous paths, dashed for conditional, async, or optional paths, and bold accent strokes for the focal path.
  - Use color systematically rather than as a random rainbow. Keep ordinary elements on quiet neutral or light-tinted fills in light mode with dark-adapted tinted tokens in dark mode, and reserve distinct hues for meaningful semantic groups or status roles.
- **Scale node density to diagram complexity.** For simple and medium diagrams, keep each node to 1 title and 1 or 2 short lines. For deep architecture comparison diagrams, concise bullet lists inside nodes are acceptable so the eye avoids jumping away, but never place prose paragraphs inside diagram nodes. Keep horizontal rows to 3 or 4 detailed nodes, or at most 5 terse nodes, so diagrams read legibly unzoomed at portrait desktop width around 900 to 1080 pixels.
- **Let the legend govern the diagram and stay 100% truthful.** Whenever a diagram distinguishes multiple visual categories or edge styles, design the legend as the authoritative key for every mark actually present in that diagram, rendering each entry with the exact same shape, swatch, or line style as the drawing itself. Never list arrows, colors, or shapes that do not appear in the diagram below it. Place the legend directly adjacent to its diagram, above or beside it, never behind a click or detached from the figure. Match its layout to its content, such as a compact horizontal `inline-flex` strip with `class="legend"` for a few marks or cleanly grouped compact rows by dimension, such as nodes, edges, and zones, when multiple dimensions are encoded; avoid bulky tables or dummy `A -> B` diagram blocks. Make every mark intuitive and visually distinct from the others, and omit a legend when direct labels and self-evident geometry already make every mark unambiguous.

## Page layout and craft

- **Continuous vertical layout with zero hidden content.** Lay out sections continuously from top to bottom rather than hiding content behind `<details>` collapses, tab pagination, or click-to-reveal drawers. On non-prototype artifacts, limit interaction to in-place visual highlighting on an always-visible diagram. As the sole exception, use a compact keyboard-operable switcher only when comparing 2 or 3 full-page low-fidelity wireframes that do not fit side by side.
- **Compact navigation for multi-section artifacts.** For artifacts with 3 or more sections, add one thin sticky top anchor bar listing the section jumps, with no theme toggle and no metadata pills. Omit navigation bars on 1 or 2 section artifacts.
- **Big picture at the top and bite-sized summary cards.** Open directly with a brief orientation of what the artifact covers and why it matters, without a decorative hero banner, followed immediately by the primary visual. Optional top summary cards must carry only 1 short headline and at most 1 brief takeaway line per card, never long sentences or dense paragraphs, and must never repeat the diagram directly below them. Mark what deserves attention beside the item that earns it, not in the opening, and explain each unfamiliar term beside its use in every diagram where it appears.
- **Co-location and side-by-side comparison.** Place each question, decision, warning, assumption, and note right beside the item it concerns rather than pooling them in a top or bottom summary, side panel, or click-to-reveal drawer. Place elements that must be connected next to each other, or draw a line between them. Show before and after views or competing options side by side at the same scale when they fit legibly within portrait desktop width, or stack them in full with aligned structure.
- **One claim per figure, mechanisms, and visual scale.** Limit each diagram or figure to one claim, and state its concrete takeaway as the heading or caption. Put action verbs on arrows and highlight added, removed, or changed paths. Pair magnitude, duration, or share comparisons with aligned visual bars or dimension cues beside exact values.
- **Restrained badges and plain-language copy.** Reserve capsule badges strictly for scan-worthy status, priority, or decision marks, such as `待拍板`, `P0`, or `阻断`; render version numbers, issue IDs, dates, and metadata as quiet plain text. Write copy in plain business and product language by default. Show exact table, field, variable, or function names when the artifact's subject is itself a technical schema, protocol, or parser, and otherwise keep any code or file anchor muted in a secondary corner only when helpful for agent annotation.
- **Stable skeleton on recurring review pages.** When the operator reviews a **review page** type repeatedly, such as recurring plans, audits, or architecture reviews, keep region order, marks, legend placement, and color meanings fixed across runs. That stability outranks layout variation or originality, while palette and typography still follow the project's design system or the subject; one-off artifacts remain free to fit their layout to the subject.
- **Selective imagery and motion.** Embed any imagery or icons inline as data URIs or inline SVG, respect `prefers-reduced-motion`, and keep the entire artifact understandable when static.

## Source fidelity and UI modes

- **Source fidelity.** Ground every metric, status, label, and control in real source facts. Separate measured values, estimates, accepted decisions, assumptions, and open questions at the item where each applies. Omit unrequested KPI strips, progress percentages, placeholder copy, and dead buttons.
- **UI mode.** When modeling a UI, match detail to the **review question**:
  - **Wireframe.** Use restrained grayscale structure and real labels to compare structurally distinct layout directions without brand polish.
  - **Mockup.** Render polished static visual appearance with semantic structure and explicitly marked non-wired boundaries.
  - **Interactive prototype.** Wire one bounded flow end to end across reachable states, including loading, empty, error, success, and disabled, with full keyboard support and explicit production boundaries.

## Build contract

- **Single offline file.** Output one `.html` file with all CSS, JavaScript, and media inlined and zero external CDN or network dependencies. Use system font stacks unless local font assets are supplied.
- **Dual theme tokens without an in-page toggle.** Declare palette colors as CSS custom properties on `:root` with both `:root[data-theme="light"]` and `:root[data-theme="dark"]` token sets plus a `@media (prefers-color-scheme: dark)` fallback so host and portfolio light and dark themes sync automatically. Make `data-theme` override the media query in both directions, keep both token sets present even when a diagram canvas uses a fixed dark or light look, and omit any in-page dark or light theme toggle button.
- **Portrait-ready width, overflow, and pan and zoom.** Design layouts to read cleanly at portrait desktop width around 900 to 1080 pixels as well as wide desktop and mobile, keeping the document body free of horizontal overflow and placing wide tables, code blocks, or diagrams inside `overflow-x: auto` containers. Add pan and zoom only when a diagram exceeds the viewport. Set bounded minimum and maximum scales, provide a reset control, set the initial fit to show the whole route, and for SVG transform a single `<g>`.

## Verify and deliver

1. **Write the file.** Save a newly generated, unsaved HTML artifact to the OS temp directory, such as `${TMPDIR:-/tmp}/<slug>.html`, or to the requested path when specified.
2. **Run deterministic lint.** Run `node <skill-dir>/../mmw-mode/scripts/check-output.mjs --kind html <file.html>`, resolving `<skill-dir>` to this skill's directory, and fix every reported issue before opening the artifact. If `html:svg_without_legend` fires on an artifact that contains only inline UI icons or a self-evident single-style diagram, verify no multi-style diagram lacks a legend instead of adding a dummy legend.
3. **Verify in a real browser.** Inspect the rendered file at portrait desktop width around 960 to 1080 pixels, wide desktop, and mobile widths in both light and dark themes for console errors, clipping, connector-label collisions, contrast failures, horizontal overflow, and interactive states. Fix every defect, then reload or open the final local `.html` file in the host's built-in browser by default when one is available, instead of a non-annotatable artifact viewer, so the operator can inspect and annotate it directly.
4. **Archive when approved or requested.** When the operator approves archiving, asks to save the artifact, or asks to link it with an HTML Portfolio entry, invoke the installed archive skill, such as `sync-html-artifact`. On later iterations of an already archived entry, update it directly without asking again.
5. **Hand off.** Complete the task only when lint passes, browser checks pass or unavailable browser tooling is noted, and the final file is open in the built-in browser when available. Link the local file or portfolio permalink, and on first generation ask once whether to archive it.
