# Waterfall Chart

**Best for:** showing how a start total becomes an end total through signed contributions — a budget bridge (FY25 baseline → FY26 plan), headcount deltas (starting roster ± hires ± attrition), conversion leak/gain, P&L walk. Use when the running total is the story: every bar either anchors the total or bridges one running level to the next, and the reader traces the path from start to end.

- **Orientation:** vertical columns only, left → right in narrative order: start total, then each signed bridge, optional subtotal, end total. A horizontal waterfall reads as a Gantt.
- **Totals anchor, bridges float.** The start total, any subtotal, and the end total are drawn from zero to their value. Bridge bars span exactly the running total before and after their contribution — an increase rises from the previous level, a decrease falls from it.
- **Carry rules (the bridge grammar).** A horizontal connector line carries the running total across each gap between adjacent bars, drawn at the shared level: from the right edge of one bar to the left edge of the next. Keep it distinct from the grid.

Place contributions in causal order when supplied. Keep signed changes distinct from cumulative balances.

**Example.** Opening 100, sales +45, costs −18, closing 127. The cost bar spans the levels 145 and 127.

**Check.** Recompute every intermediate balance and the endpoint. Show any unexplained residual.

[Original example · Cloud budget bridge · Waterfall chart](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-waterfall.html)
