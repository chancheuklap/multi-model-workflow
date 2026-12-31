# Sankey / Flow-Quantity

**Best for:** showing where a *quantity* goes as it splits and merges across a small number of stages — CI compute budgets, funnel-adjacent volume flows, cost or headcount allocation. This is the one type where band **thickness carries data**; if the reader doesn't need to compare magnitudes, use process or pyramid instead.

- **Flows are filled ribbons**, not stroked lines: a single closed `<path>` per flow. Top edge is a cubic Bézier from the source node's top-offset to the target node's top-offset; bottom edge is the same curve run in reverse from target-bottom back to source-bottom. **Both** control points sit at the horizontal midpoint between the two columns, each at the y of the end it belongs to: `C midX,y0 midX,y1 targetX,y1`. That is what makes the band leave and arrive **horizontally**, so it plugs into each bar square-on. Putting the second control on the target's x instead (`C midX,y0 targetX,y1 targetX,y1`) collapses it onto the endpoint, the arrival tangent degenerates, and every ribbon meets its bar at a visible slant — it looks like the band is not attached.
- **Node ordering minimizes crossings.** Order nodes within each column so that flows converging on (or diverging from) the same node stay in a consistent top-to-bottom sequence across columns. If two ribbons still cross more than once, reorder the nodes — don't let them tangle.

Label nodes with name, quantity and unit. Ribbons convey direction by stage order without arrowheads.

Pick **one px-per-unit constant `k`** for the whole diagram and apply it to every node and ribbon thickness. Use actual quantities. Label any loss, outside input or change in inventory explicitly.

**Example.** At 2 pixels per unit, 50 incoming units split into 30 and 20. The 100-pixel band splits into bands 60 and 40 pixels thick.

**Check.** Reconcile each node in source units, then check rendered thickness at both ends of each ribbon.

[Original example · CI compute budget · Sankey](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-sankey.html)
