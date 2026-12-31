---
name: big-pics-little-words
description: "Standalone HTML artifacts for visual explanations, diagrams, comparisons, wireframes, mockups, and interactive prototypes. Not for product web UIs or app code."
---

# Big pics, little words

Use this skill for standalone offline **HTML artifacts** that help the operator understand a subject, compare options, or evaluate a UI visual. For throwaway code prototypes on a branch or dev server that settle engineering/behavioral decisions before `Feature`, call the Skill tool with "prototype" instead.

## Audience and grounding

Call the Skill tool with "principle". Always apply **Self-Explanatory**. Apply conditional principles when triggered: **Read Before You Conclude** for existing files or systems, **The Baseline Is the Contract** for approved wording or designs, and **Explain the Number** for performance measurements or eval results. Check other numbers against their sources.

Use plain business and product language. Titles and headings state the scope or conclusion. Keep questions in the body. Show each question, decision, warning and note beside its subject without a click. Keep related evidence in the same view so the reader can compare without remembering a previous screen.

For a Portfolio handoff, archived revision or cross-link, call the Skill tool with "sync-html-artifact" **before drafting**. Resolve the entry ID and version from the handoff or catalog. Read the actual page and any annotations. Verify cross-link targets against the catalog before using `/#<id>`. For a registered teaching book, follow the archive skill’s course references for the tracked book, saved answers and publication instead of the standalone file workflow.

## Build the explanation

1. **Establish scope before layout.** For a collection, an unfamiliar subject or a comparison across sources, call the Skill tool with "research" for a source-backed outline. Supply the requested scope and material. Use the outline to plan the page and cite evidence beside the claims it supports. For an approved draft or a layout-only change, skip research and preserve the supplied content.
2. **Map the whole subject.** Lead a broad introduction with a visual map of the relationships among the parts. Carry the overview’s labels into the details. For each part, show what it does, which conditions change its behavior and how to recognize the result. Preserve requested full references.
3. **Design each view.** Pick the representation that serves the reader's question (prose for conclusions, diagrams for structure, interactive examples for conditions, animation/video for timing) only when it clarifies or tests understanding. Keep facts, failure paths, and uncertainty consistent across formats. For diagrams and charts, use [Diagram selection](DIAGRAMS.md). Read the selected type guide before drawing. Use the matching composition guides below for analysis, technical illustrations and UI.
4. **Write in the figure’s context.** Call the Skill tool with "technical-writing" for wording and meaning checks on prose, labels, captions and alternative text. Draft in Chinese by default, including figure text. Big Pics Little Words owns the visual choices and final HTML delivery.

## Page layout

- Lay out sections in continuous vertical flow. For three or more sections, include a thin sticky bar of section links. Keep the overview, conclusions and qualifications visible without interaction.
- Show before and after views or competing options side by side at equal scale when legible at portrait width, or stack with aligned structure. A compact keyboard-operable switcher is allowed for 2 or 3 full-page low-fidelity wireframes that cannot fit side by side.
- For any diagram, pick the simplest available tool whose rendered output delivers clear spatial structure, at-a-glance visual hierarchy (shape, line style, semantic color), and an adjacent legend matching what actually renders (omit the legend when geometry and labels are self-evident; never write a text legend for styles that do not render). Do not repeat in prose what a diagram or table already shows.
- Inline imagery and icons, respect `prefers-reduced-motion` and keep the page legible when static.

## Composition

Every element must earn its place by answering a question the user has.

- Prefer interaction detail over permanent panels, toolbars, repeated legends, or long stacks.
- Keep filters, selections, and other presentation-only interactions local.
- Show only metrics that explain the requested behavior. Put live values in control headers or on the visual before cards. Treat maxima as ceilings, not targets. Never invent qualitative scores, status cards, or secondary fact grids to fill space.

### Interactive explainer or simulation

When the outcome depends on a condition, let the reader change it and see the effect in place. Start with a meaningful example. Keep the initial result and the assumptions visible. Interactive results must follow a supported model or explicitly labeled assumptions, not decorative controls. Distinguish measured values, estimates, accepted decisions and open questions beside each item.

- Within a simple interactive figure, use compact controls, one dominant visual and one short selection detail. For analytical comparisons allow linked evidence and inspection within the figure. Default to no summary cards; allow up to three only when changing metrics are central.
- Crop empty space and fit the available inline width. For step-throughs, update one current visual.

### Illustrated overviews

- For a walkthrough of successive screens, draw one illustrated HTML/SVG overview. Show all the named screens together, connect their sketches in order, and mark the cue that identifies each step. For a question about how a visible field changes, use the illustrated HTML/SVG overview to show its before and after values on one recognizable screen or record. Use the same view to show how parts fit or to mark a matching or changed field on each record.
- For these views and the physical anatomy of systems or components, read [Illustrated explainers](TECHNICAL-ILLUSTRATIONS.md).

### Charts and maps

Read [Choose a chart](CHART-EXAMPLES.md) for quantitative comparisons, trends and distributions. Read [Maps](MAPS.md) for geographic maps. Read [Advanced charts](ADVANCED-CHARTS.md) **before choosing a view** to reconcile signals, estimate uncertainty, choose under constraints, explain drivers of change or link plots. Skip it for routine trends, lookups, simple overlays and styling.

## UI modes

For an open UI design, apply **Start From What Exists** before proposing layouts or interactions. For mockups, read [UI mockups](MOCKUPS.md). When modeling a UI, match detail to the **review question**:
- **Wireframe.** Restrained grayscale structure with real labels to compare layout directions without brand polish.
- **Mockup.** Polished static appearance with semantic structure and explicitly marked non-wired boundaries.
- **Interactive prototype.** One bounded flow wired end to end across loading, empty, error, success, and disabled states with full keyboard support and explicit production boundaries.

## Build contract

- **Single offline file.** Inline all CSS, JavaScript, and media with zero external CDN or network dependencies; use system font stacks unless local fonts are supplied.
- **Dual theme tokens without an in-page toggle.** Declare palette CSS custom properties on `:root` with `:root[data-theme="light"]`, `:root[data-theme="dark"]`, and a `@media (prefers-color-scheme: dark)` fallback so host and portfolio themes sync automatically (`data-theme` overrides the media query in both directions). Keep both token sets present even on fixed-tone diagram canvases, and never add an in-page theme toggle button.
- **Portrait-ready width, overflow, and pan and zoom.** Keep the body free of horizontal overflow across portrait desktop (`900 to 1080px`), wide desktop, and mobile, wrapping wide tables, code, or diagrams in `overflow-x: auto`. Add bounded pan and zoom with a reset control and initial fit-to-route only when a diagram exceeds the viewport (transforming a single `<g>` in SVG).

Define all referenced styles and theme variables in the page, including `--background`, `--foreground` and any series colors. Set `color-scheme` to match the active theme. Use HTML and CSS, inline SVG or Canvas.

### Color

- Make every fill, stroke, text, border, shadow, chart, and canvas color theme-aware. Never hardcode light or dark palettes such as white panels, off-white backgrounds, black text, slate strokes, or Tailwind color literals.
- Keep text readable against its actual background. Muted or secondary colors must retain clear contrast; never use `.text-muted` inside `.card` or another filled container unless its background preserves that contrast.
- Never add decorative borders, outlines, or strokes to progress tracks, meters, bars, stacked segments, or other filled quantitative marks. Use a subtle neutral or translucent track and distinguish marks with fill, contrast, spacing, or opacity.
- For categorical data use `--viz-series-1` through `--viz-series-6` for chart series and diagram paths. In diagrams, start with the first two series colors. Use `color-mix()` to tint panel headers and nodes and give borders and arrows a stronger shade. Keep each path the same color across panels.
- Use [one color range](CHART-EXAMPLES.md#related-plots-and-html-colors) and consistent symbols across marks, legends, labels and controls. On series buttons, keep the marker visible. Keep the text legible.
- Pair color with text, shape or line style. Keep the selection apparent without color.

### Numeric columns in number-dense tables

- Number density: many numbers on screen at once is not a problem. Crowding without alignment is. Use `font-variant-numeric: tabular-nums` for all numeric columns. Right-align numbers. Left-align labels.

### Typography

- Set a local type scale (`--font-size-base`) and line heights, with regular (`400`) or medium (`500`) body text. At the default scale, body text is 14px and `.text-small` is 12px.
- Use `h1`, `h2` or `h3` for headings. Avoid titles that repeat the prompt or duplicate nearby text.
- Use `.tabular-nums` on changing or aligned numbers. Avoid it for editorial or decorative numerals.
- Headings and paragraphs have zero margins. Prefer spacing relative to `--font-size-base` and keep titles and subtitles together.

## Layout and accessibility

- Use semantic HTML, keyboard-accessible controls, and concise labels.
- Use `aria-live="polite"` for dynamic results, selections, and simulator updates. Use `role="alert"` for validation errors. Do not announce every hover or animation frame.
- At every supported width, text, controls, cards, toolbars, and dynamic content must fit without overlap or clipping. Reflow by stacking or wrapping.
- Size every SVG from its actual container. At narrow widths, reduce ticks and declutter annotations. Aim for labels of at least 11 screen pixels. Never shrink a fixed-width `viewBox`.
- Keep native tab order; never add `tabindex`.
- Use native `button`, `input`, `select`, and `textarea` elements.
- Keep browser or utility focus styles; never override them.
- On coarse pointers, provide non-overlapping effective targets about 44px by 44px without breaking 320px layouts; visible icons and marks may stay small. Keep fine-pointer controls compact. On touch screens use at least 16px editable-field text.
- Keep essential content and actions available without hover.
- Mark decorative icons `aria-hidden="true"`. Put action icons inside labeled controls; use a visible label or `aria-label` for icon-only actions.

## Verify and deliver

1. **Write the file** to `/tmp/mmw/html/<slug>.html` or the requested path. Stage revisions outside the archive.
2. **Run deterministic lint** with `node <skill-dir>/scripts/check-html.mjs <file.html>` and fix every reported issue. If `html:svg_without_legend` fires on icon-only or unambiguous single-style SVGs, verify no multi-style diagram lacks a legend rather than adding a dummy legend.
3. **Verify in a real headless browser** without launching a foreground system browser.
   - **Visual explanation.** For explainers and comparisons, inspect the opening view at portrait desktop width (`900 to 1080px`). Using only the heading, marks, labels and legend, point to the visual feature that reveals the main relationship. Repeat for each major mechanism or comparison. If the reader must reconstruct it from paragraphs, a list or a previous screen, regroup the evidence and redraw. Check the rendered page against the source-backed outline or supplied content for missing branches, exceptions and outcomes. Apply the checks in each selected diagram guide.
   - **Rendering.** Check portrait desktop, wide desktop and mobile in both light and dark themes for console errors, clipping, label collisions, contrast, overflow and interactive states. Test keyboard access, a changed condition and an edge case where applicable. Fix defects and recheck, then close the temporary browser or CLI session immediately.
   - **Preview.** Open or reload the local `.html` file in the host's built-in browser when available so the operator can inspect and annotate it directly.
4. **Hand off the verified page.** Report any browser checks you could not run. For a new local page, link the file and ask once whether to archive it unless the operator already decided.
5. **HTML Portfolio.** For an approved first archive or a revision of an archived page, call the Skill tool with "sync-html-artifact". Save a new entry once. Update the original ID on later iterations without asking again, preserving its assets and history. Return the versionless permalink and version reported by the archive tool. When the tool is unavailable, hand off the local file and identify the pending archive action.
