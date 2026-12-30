---
name: big-pics-little-words
description: "Standalone HTML artifacts for visual explanations, diagrams, comparisons, wireframes, mockups, and interactive prototypes. Not for product web UIs or app code."
---

# Big pics, little words

Use this skill for standalone offline **HTML artifacts** that help the operator understand a subject, compare options, or evaluate a UI visual in one view. For throwaway code prototypes on a branch or dev server that settle engineering/behavioral decisions before `Feature`, use [Prototype](../mmw-mode/playbooks/prototype.md) instead.

## Audience and grounding

Use [Reader and source](../technical-writing/references/reader.md) for the page. Draft [Chinese](../technical-writing/references/write-zh.md) by default, including figure text. Check [Chinese labels, captions, names with long modifiers, mixed terms and translations](../technical-writing/references/write-zh-bilingual.md) where applicable. Use [English style](../technical-writing/references/write-en.md) only for English passages.

Make the artifact self-contained. Use the examples in [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md) when a reference or causal claim is hard to anchor. Use [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md) for claims that depend on linked files, callers or handoffs, [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md) for approved wording or designs, and [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md) for decisions that rely on performance measurements or eval results. Check other numbers against their sources.

## Visual grammar and legends

Choose [what to show](../technical-writing/references/visuals.md) for the review question, then render it in HTML and CSS, inline SVG, or Canvas. Use [technical instructions](../technical-writing/references/write-technical.md) when labels or controls describe actions or states. Keep styling calm and restrained, letting diagram grammar rather than identical card templates drive each section.

- **Choose a canonical diagram grammar first.** Match the structure to an established notation (flowchart or activity for steps and branches, sequence for ordered actor calls, state machine for lifecycles, topology or architecture map for components and boundaries, tree or mind map for hierarchy, Sankey or data-flow for volume and movement, timeline or waterfall for time). Let structure carry the argument. If removing text leaves only an arbitrary grid of boxes, pick a more expressive grammar and never disguise a text card grid as a flowchart.
- **Design a small, intuitive visual vocabulary.** Keep distinguished categories few enough to read at a glance without memorizing a cipher, using one consistent channel per dimension:
  - Established shapes for roles (stadium terminals, decision diamonds, cylinders for stores, dashed frames for boundaries).
  - Line styles and arrowheads for relationships (solid for primary or synchronous paths, dashed for conditional, async, or optional paths, bold accent strokes for the focal path).
  - Systematic color with quiet neutral or light-tinted fills in light mode and dark-adapted tinted tokens in dark mode, reserving distinct hues for meaningful semantic groups or status roles.
- **Scale node density to complexity.** Keep simple and medium nodes to 1 title plus 1 or 2 short lines; concise bullets inside deep architecture comparison nodes are fine so the eye avoids jumping away, but never prose paragraphs. Cap rows at 3 or 4 detailed nodes (at most 5 terse nodes) so diagrams read unzoomed at portrait desktop width (`900 to 1080px`).
- **Let the legend govern the diagram and stay 100% truthful.** Whenever a diagram encodes multiple categories or edge styles, place the legend directly adjacent (above or beside, never detached or behind a click) using the exact shape, swatch, or line style drawn and listing zero unused marks. Make every mark intuitive and visually distinct from the others. Use a compact `inline-flex` `class="legend"` strip for a few marks or dimension-grouped compact rows for multi-dimension keys, avoiding bulky tables or dummy `A -> B` blocks. Omit a legend when direct labels and self-evident geometry already make every mark unambiguous.

## Page layout and craft

- **Continuous vertical flow, zero hidden content.** Lay out sections top to bottom without `<details>`, tabs, or click-to-reveal drawers. Limit non-prototype interaction to in-place visual highlighting (sole exception is a compact keyboard-operable switcher only when comparing 2 or 3 full-page low-fidelity wireframes that cannot fit side by side).
- **Compact sticky anchor nav.** Include one thin sticky top anchor bar of section jumps only for artifacts with 3 or more sections (no metadata pills); omit for 1 or 2 sections.
- **Big picture first, bite-sized cards.** Open with a brief orientation of what the artifact covers and why it matters (no decorative hero banner), followed immediately by the primary visual. Optional top summary cards hold at most 1 short headline plus 1 brief takeaway line. Reserve surrounding prose for what the visual cannot convey. For a long draft, apply the [structural review](../technical-writing/references/long-form.md) to figure and table repetition. Mark what deserves attention beside the item that earns it, not in the opening.
- **Co-location and side-by-side comparison.** Place every question, decision, warning, assumption, and note beside the item it concerns rather than pooling them at the top, bottom, or side panel. Connect related elements by proximity or a line. Show before and after views or competing options side by side at equal scale when legible at portrait width, or stack with aligned structure.
- **One claim per figure, mechanisms, and visual scale.** State the figure's concrete takeaway in its heading or caption, label arrows with action verbs, highlight added, removed, or changed paths, and pair magnitude, duration, or share values with aligned visual bars.
- **Restrained badges and plain-language copy.** Reserve capsule badges strictly for scan-worthy status, priority, or decision marks (`待拍板`, `P0`, `阻断`); render versions, issue IDs, dates, and metadata as plain text. Write plain business and product language by default; show exact code, table, or protocol identifiers when that is the subject, otherwise keep anchors muted in a secondary corner only when helpful for agent annotation.
- **Stable skeleton on recurring review pages.** When the operator reviews a **review page** type repeatedly (such as audits or architecture reviews), keep region order, marks, legend placement, and color meanings fixed across runs. That stability outranks visual novelty, while palette and typography still follow the project's design system or the subject; one-off artifacts fit layout to the subject.
- **Selective imagery and motion.** Inline all imagery and icons as data URIs or inline SVG, respect `prefers-reduced-motion`, and keep the artifact legible when static.

## Source fidelity and UI modes

Ground every metric, status, label, and control in real source facts, separating measured values, estimates, accepted decisions, assumptions, and open questions beside each item. Omit unrequested KPI strips, progress percentages, placeholder copy, and dead buttons.

For an open UI design, apply [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) before proposing layouts or interactions. When modeling a UI, match detail to the **review question**:
- **Wireframe.** Restrained grayscale structure with real labels to compare layout directions without brand polish.
- **Mockup.** Polished static appearance with semantic structure and explicitly marked non-wired boundaries.
- **Interactive prototype.** One bounded flow wired end to end across loading, empty, error, success, and disabled states with full keyboard support and explicit production boundaries.

## Build contract

- **Single offline file.** Inline all CSS, JavaScript, and media with zero external CDN or network dependencies; use system font stacks unless local fonts are supplied.
- **Dual theme tokens without an in-page toggle.** Declare palette CSS custom properties on `:root` with `:root[data-theme="light"]`, `:root[data-theme="dark"]`, and a `@media (prefers-color-scheme: dark)` fallback so host and portfolio themes sync automatically (`data-theme` overrides the media query in both directions). Keep both token sets present even on fixed-tone diagram canvases, and never add an in-page theme toggle button.
- **Portrait-ready width, overflow, and pan and zoom.** Keep the body free of horizontal overflow across portrait desktop (`900 to 1080px`), wide desktop, and mobile, wrapping wide tables, code, or diagrams in `overflow-x: auto`. Add bounded pan and zoom with a reset control and initial fit-to-route only when a diagram exceeds the viewport (transforming a single `<g>` in SVG).

## Verify and deliver

1. **Write the file** to `/tmp/mmw/html/<slug>.html` or the requested path.
2. **Run deterministic lint** with `node <skill-dir>/../mmw-mode/scripts/check-output.mjs --kind html <file.html>` and fix every reported issue. If `html:svg_without_legend` fires on icon-only or unambiguous single-style SVGs, verify no multi-style diagram lacks a legend rather than adding a dummy legend.
3. **Verify in a real headless browser** at portrait desktop (`900 to 1080px`), wide desktop, and mobile in both light and dark themes for console errors, clipping, label collisions, contrast, overflow, and interactive states, then close the temporary browser or CLI session immediately (never launch a foreground headed system browser that steals focus or leaves windows behind). Fix every defect, then open or reload the local `.html` file in the host's built-in browser by default when available, instead of a non-annotatable artifact viewer, so the operator can inspect and annotate it directly.
4. **Archive when approved or requested** using the installed archive skill (`sync-html-artifact`); update already-archived entries directly on later iterations without asking again.
5. **Hand off** once lint and browser checks pass (or unavailable browser tooling is noted) and the file is open in the built-in browser when available. Link the local file or portfolio permalink, and ask once on first generation whether to archive it.
