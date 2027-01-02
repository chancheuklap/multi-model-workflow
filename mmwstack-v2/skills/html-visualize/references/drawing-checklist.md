## 4. Universal Anti-patterns

These mark "AI slop" schematics of any type:

| Anti-pattern | Why it fails |
|---|---|
| Dark mode + cyan/purple glow | Looks "technical" without design decisions |
| Identical boxes for every node | Erases hierarchy |
| Legend floating inside the diagram area | Collides with nodes |
| Arrow labels with no masking rect | Bleeds through the line |
| Vertical `writing-mode` text on arrows | Unreadable |
| Reproducing Mermaid's renderer layout | Imports automatic spacing and routing instead of making an editorial layout |
| Unclear connectors | Labels touching their stroke, masks clipped by a later node, overlapping paths, shared attach points, transit behind a non-endpoint box |

Type-specific anti-patterns live in each type reference linked in the guide.

---

## 6. Core SVG Primitives

Universal building blocks. Type-specialized primitives (lifeline, activation bar, region) live in the relevant type reference linked in the guide. Optional primitives:

- Editorial callouts → [primitive-annotation.md](primitive-annotation.md)
- Hand-drawn variant → [primitive-sketchy.md](primitive-sketchy.md)
- Icon set (laptop, server, DB, K8s, Docker, AWS, …) → [primitive-icons.md](primitive-icons.md). Browse the gallery at [`assets/icons.html`](../assets/icons.html).
- Terminal / CLI-window variant → [primitive-terminal.md](primitive-terminal.md)
- Optional explanatory motion → [animation.md](animation.md)

Exact markup (background, dotted paper, markers, node box, arrow label, legend) and the long form of each connector rule: [`references/primitives-core.md`](primitives-core.md). The static templates (`template.html`, `template-dark.html`, `template-full.html`) already define the background and the `arrow`, `arrow-accent`, and `arrow-link` markers; `template-motion.html` defines only its own prefixed marker, so add the others from primitives-core.md when a motion diagram needs them.

- **Arrows:** `muted` by default, `accent` for the headline path, `link` for HTTP/API and external calls, dashed `5,4` for optional, passive, return, or async. Draw arrows before boxes so lines sit behind nodes.
- **Node box:** an opaque paper mask rect, then the styled box at `rx=6`, a rectangular type tag at `rx=2` (not a pill), the name in Geist 600, and a Geist Mono sublabel.

The six connector rules are in `SKILL.md` §6; their long form is in [primitives-core.md § Connector rules](primitives-core.md#connector-rules).

---

## 7. Layout & Spacing

By default, structural geometry sits on a 4px grid: node origins, widths, heights, gaps, and padding divide by 4. Type sizes follow the role ramp in [output-spec.md](output-spec.md), not the grid. Allowed values, the off-grid exceptions, and page layout: [`references/layout-budget.md`](layout-budget.md).

---

## 8. Summary Card Pattern (optional)

Don't use 3 identical generic cards. Vary the treatment: column widths such as `1.1fr 1fr 0.9fr`, a white background with a 1px hairline border and 6px radius, no `box-shadow`. Markup and the card-dot variants: [layout-budget.md § Summary Card Pattern](layout-budget.md#summary-card-pattern).

---

## 9. Pre-Output Checklist (Taste Gate)

Run before producing any diagram.

**Type fit:**

- [ ] If behavior matters, did I choose the relevant semantic patterns before the visual type and load `semantic-patterns.md`?
- [ ] Right visual type for the layout? (§3 visual-type guide)
- [ ] Would a table / paragraph do the same job?
- [ ] Loaded the matching type reference linked in the visual-type guide?
- [ ] If this is an import — format, size, detail level, and audience set? `viewBox` and type ramp match the size preset? (§11, [output-spec.md §6](output-spec.md))
- [ ] If this is an import — fidelity ledger ready to report? (§11)

**Signal:**

- [ ] Legend covers every type used — and nothing extra?

**Technical:**

- [ ] From the installed skill directory, did `python3 scripts/self_check.py <file>` pass? It covers the accessible-SVG contract (`role="img"`, `aria-labelledby`, `<title>` first, filled and prefixed `<title>` / `<desc>` IDs), single-file safety, document completeness, content inside the viewBox, and motion basics.
- [ ] Connectors traceable, and no box overlaps another? From the installed skill directory, run `python3 scripts/verify_geometry.py <file>`, then check the rest on the render-and-look PNG (§10).
- [ ] Arrows drawn before boxes, every arrow label on an opaque `fill="{paper}"` rect, no vertical `writing-mode` text?
- [ ] **`min-width` equals the viewBox width, and the SVG sits in a local `overflow-x: auto` wrapper? (Otherwise a phone scrolls the whole page — or an `overflow: hidden` ancestor clips the diagram with no scrollbar at all. See [output-spec.md](output-spec.md).)**
- [ ] If animated, does the complete static/no-JS frame work, and does reduced motion hide/disable playback? From an installed skill, manually check print and static-query states on top of the self-check.

---
