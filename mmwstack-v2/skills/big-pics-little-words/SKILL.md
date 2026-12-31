---
name: big-pics-little-words
description: "Standalone HTML artifacts for visual explanations, diagrams, comparisons, wireframes, mockups, and interactive prototypes. Not for product web UIs or app code."
---

# Big pics, little words

Use this skill for standalone offline **HTML artifacts** that help the operator understand a subject, compare options, or evaluate a UI visual in one view. For throwaway code prototypes on a branch or dev server that settle engineering/behavioral decisions before `Feature`, call the Skill tool with "prototype" instead.

## Audience and grounding

Call the Skill tool with "technical-writing" for audience, source fidelity and wording. Draft Chinese by default, including figure text. Check Chinese labels, captions, names with long modifiers, mixed terms and translations where applicable. Use English style only for English passages.

Call the Skill tool with "principle". Always apply **Self-Explanatory**. Apply conditional principles when triggered: **Read Before You Conclude** for existing files or systems, **The Baseline Is the Contract** for approved wording or designs, and **Explain the Number** for performance measurements or eval results. Check other numbers against their sources.

Use plain business and product language. Titles and headings state the scope or conclusion. Keep questions in the body. Show each question, decision, warning and note beside its subject without a click. Keep related evidence in the same view so the reader can compare without remembering a previous screen.

For a Portfolio handoff, revision or cross-link, call the Skill tool with "sync-html-artifact" **before drafting**. Resolve the entry ID and version from the handoff or catalog. Read the actual page and any annotations. Verify cross-link targets against the catalog before using `/#<id>`. For a registered teaching book, follow the archive skill’s course references for the tracked book, saved answers and publication instead of the standalone file workflow.

## Visual grammar and legends

**Design the visual explanation before writing the prose.** For explainers and comparisons, identify the relationship the reader needs to see and bring the facts that reveal it into one view. For a broad introduction, map the whole subject first, then follow the same labels and order into the details. Keep requested full references intact and easy to find.

**Match the visual form to the relationship.** Branch a flowchart at decisions, trace handoffs in a sequence diagram, map components within their boundaries, show lifecycles as state machines, or plot changes over time on a shared axis. For a comparison of 15 capabilities, a matrix with work stages as columns and coverage levels as rows reveals gaps before the reader reaches the individual evidence.

Render in HTML and CSS, inline SVG, or Canvas. Use technical instructions when labels or controls describe actions or states.

- **Design a small, intuitive visual vocabulary.** Keep distinguished categories few enough to read at a glance without memorizing a cipher, using one consistent channel per dimension:
  - Established shapes for roles (stadium terminals, decision diamonds, cylinders for stores, dashed frames for boundaries).
  - Line styles and arrowheads for relationships (solid for primary or synchronous paths, dashed for conditional, async, or optional paths, bold accent strokes for the focal path).
  - Systematic color with quiet neutral or light-tinted fills in light mode and dark-adapted tinted tokens in dark mode, reserving distinct hues for meaningful semantic groups or status roles.
- **Scale node density to complexity.** Keep simple and medium nodes to 1 title plus 1 or 2 short lines; concise bullets inside deep architecture comparison nodes are fine so the eye avoids jumping away, but never prose paragraphs. Cap rows at 3 or 4 detailed nodes (at most 5 terse nodes) so diagrams read unzoomed at portrait desktop width (`900 to 1080px`).
- **Let the legend govern the diagram and stay 100% truthful.** Whenever a diagram encodes multiple categories or edge styles, place the legend directly adjacent (above or beside, never detached or behind a click) using the exact shape, swatch, or line style drawn and listing zero unused marks. Make every mark intuitive and visually distinct from the others. Use a compact `inline-flex` `class="legend"` strip for a few marks or dimension-grouped compact rows for multi-dimension keys, avoiding bulky tables or dummy `A -> B` blocks. Omit a legend when direct labels and self-evident geometry already make every mark unambiguous.

## Page layout and craft

- **Lead with the primary visual.** In explainers and comparisons, give the main figure the largest share of the opening view. Use position, scale and contrast to draw the eye to the finding. Keep any opening summary to a headline and one short takeaway. Illustrate each major mechanism or comparison where it arises. Reserve adjacent prose for causes, qualifications and evidence the figure cannot convey. For long drafts, check for repetition around figures and tables.
- **Continuous vertical flow.** Lay out sections top to bottom without `<details>`, tabs, or click-to-reveal drawers. A compact keyboard-operable switcher is allowed only for 2 or 3 full-page low-fidelity wireframes that cannot fit side by side.
- **Interactive explanations.** Keep findings, caveats and decisions visible without interaction. Highlight related elements in place. When a changing condition explains the result, start with a meaningful example. Let the reader vary the condition and compare the new result with the original in the same view. Use supported data or show the assumptions beside the control.
- **Compact sticky anchor nav.** Include one thin sticky top anchor bar of section jumps only for artifacts with 3 or more sections (no metadata pills); omit for 1 or 2 sections.
- **Co-location and side-by-side comparison.** Place every question, decision, warning, assumption, and note beside the item it concerns rather than pooling them at the top, bottom, or side panel. Connect related elements by proximity or a line. Show before and after views or competing options side by side at equal scale when legible at portrait width, or stack with aligned structure.
- **One claim per figure, mechanisms, and visual scale.** State the figure's concrete takeaway in its heading or caption, label arrows with action verbs, highlight added, removed, or changed paths, and pair magnitude, duration, or share values with aligned visual bars.
- **Restrained badges and plain-language copy.** Reserve capsule badges strictly for scan-worthy status, priority, or decision marks (`待拍板`, `P0`, `阻断`); render versions, issue IDs, dates, and metadata as plain text. Write plain business and product language by default; show exact code, table, or protocol identifiers when that is the subject, otherwise keep anchors muted in a secondary corner only when helpful for agent annotation.
- **Stable skeleton on recurring review pages.** When the operator reviews a **review page** type repeatedly (such as audits or architecture reviews), keep region order, marks, legend placement, and color meanings fixed across runs. That stability outranks visual novelty, while palette and typography still follow the project's design system or the subject; one-off artifacts fit layout to the subject.
- **Imagery and motion.** When location matters, annotate a screenshot or illustration. When timing matters, show the transition in motion. Inline all imagery and icons as data URIs or inline SVG, respect `prefers-reduced-motion`, and keep the artifact legible when static.

## Source fidelity and UI modes

Ground every metric, status, label, and control in real source facts, separating measured values, estimates, accepted decisions, assumptions, and open questions beside each item. Omit unrequested KPI strips, progress percentages, placeholder copy, and dead buttons.

For an open UI design, apply **Start From What Exists** before proposing layouts or interactions. When modeling a UI, match detail to the **review question**:
- **Wireframe.** Restrained grayscale structure with real labels to compare layout directions without brand polish.
- **Mockup.** Polished static appearance with semantic structure and explicitly marked non-wired boundaries.
- **Interactive prototype.** One bounded flow wired end to end across loading, empty, error, success, and disabled states with full keyboard support and explicit production boundaries.

## Build contract

- **Single offline file.** Inline all CSS, JavaScript, and media with zero external CDN or network dependencies; use system font stacks unless local fonts are supplied.
- **Dual theme tokens without an in-page toggle.** Declare palette CSS custom properties on `:root` with `:root[data-theme="light"]`, `:root[data-theme="dark"]`, and a `@media (prefers-color-scheme: dark)` fallback so host and portfolio themes sync automatically (`data-theme` overrides the media query in both directions). Keep both token sets present even on fixed-tone diagram canvases, and never add an in-page theme toggle button.
- **Portrait-ready width, overflow, and pan and zoom.** Keep the body free of horizontal overflow across portrait desktop (`900 to 1080px`), wide desktop, and mobile, wrapping wide tables, code, or diagrams in `overflow-x: auto`. Add bounded pan and zoom with a reset control and initial fit-to-route only when a diagram exceeds the viewport (transforming a single `<g>` in SVG).

## Verify and deliver

1. **Write the file** to `/tmp/mmw/html/<slug>.html` or the requested path. Stage revisions outside the archive.
2. **Run deterministic lint** with `node <skill-dir>/scripts/check-html.mjs <file.html>` and fix every reported issue. If `html:svg_without_legend` fires on icon-only or unambiguous single-style SVGs, verify no multi-style diagram lacks a legend rather than adding a dummy legend.
3. **Verify in a real headless browser** without launching a foreground system browser.
   - **Visual explanation.** For explainers and comparisons, inspect the opening view at portrait desktop width (`900 to 1080px`). Using only the heading, marks, labels and legend, point to the visual feature that reveals the main relationship. Repeat for each major mechanism or comparison. If the reader must reconstruct it from paragraphs, a list or a previous screen, regroup the evidence and redraw. Check the result against the request and retain every qualification that changes the conclusion.
   - **Rendering.** Check portrait desktop, wide desktop and mobile in both light and dark themes for console errors, clipping, label collisions, contrast, overflow and interactive states. Fix defects and recheck, then close the temporary browser or CLI session immediately.
   - **Preview.** Open or reload the local `.html` file in the host's built-in browser when available so the operator can inspect and annotate it directly.
4. **Hand off the verified page.** Report any browser checks you could not run. For a new local page, link the file and ask once whether to archive it unless the operator already decided.
5. **HTML Portfolio.** For an approved first archive or a revision of an archived page, call the Skill tool with "sync-html-artifact". Save a new entry once. Update the original ID on later iterations without asking again, preserving its assets and history. Return the versionless permalink and version reported by the archive tool. When the tool is unavailable, hand off the local file and identify the pending archive action.
