# Chart checks

Use the matching checker for figures that follow the example's markup. Run from the skill directory with the standalone figure HTML. For a report with several figures, check each matching figure separately. Keep the report as the deliverable.

| Example | Command | Evidence |
|---|---|---|
| [Waterfall](../assets/example-waterfall.html) | `python3 scripts/verify-waterfall.py <file>` | Signed changes, subtotals, end total, bridge heights and labels agree. |
| [Sankey with conserved flows](../assets/example-sankey.html) | `python3 scripts/verify-sankey.py <file>` | The ribbon widths and incoming and outgoing totals agree. |
| [Heatmap](../assets/example-heatmap.html) | `python3 scripts/verify-heatmap.py <file>` | Cell values agree with the encoded scale. |
| [Unit grid](../assets/example-unit-grid.html) | `python3 scripts/verify-unit-grid.py <file>` | Equal cells and declared counts agree. |

These checks assume the example's geometry and encodings. For other representations check the same relationships directly against the data. A correct sum cannot establish that the starting values came from the right source.

## Source comparison for unbalanced flows

When source inflow and outflow differ, skip the conservation checker. Compare each endpoint, printed quantity and ribbon width directly with the source using one scale. If 5,200 minutes enter a stage and 4,400 have documented outcomes, show both. At 0.02 px per minute the ribbons measure 104 px and 88 px. Leave the difference unexplained unless the source accounts for it.
