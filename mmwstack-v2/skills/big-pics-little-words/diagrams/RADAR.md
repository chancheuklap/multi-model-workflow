# Radar / Spider

**Best for:** comparing entities across several quantitative criteria on a single normalized 0–N scale. Capability matrices, product or backend evaluations, framework/team scorecards. Where a comparison table starts running out of horizontal room, radar makes the shape of each option legible at a glance.

- **N axes.** Equally spaced on a regular polygon-N. First axis at the top (`-90°`), going clockwise.
- **Scale ticks** (e.g. `2 4 6 8 10`) only on the **first (top) axis** — putting numbers on every spoke clutters the chart fast. `arrow-label` role 12px, `muted`, anchored end at `cx − 6`.
- **Series polygon:** stroke 1.5px at the series color, fill the same color at `0.18` opacity (`0.22` in dark). Stroke 1.8px on the focal series — a subtle weight bump.

Use comparable normalized axes and keep the order and direction identical across series.

**Example.** Compare two devices on three measured attributes normalized against the same published targets.

**Check.** Check units and scale direction. Trace each vertex back to the original measure. Polygon area is not a total.

[Original example · Storage backends · Capability radar](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-radar.html)
