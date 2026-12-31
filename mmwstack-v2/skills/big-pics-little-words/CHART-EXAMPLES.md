# Choose a chart

Give standalone charts one short, factual title naming measure and scope. Emphasize the main comparison with direct labels and color before interaction. Keep dense context small and neutral.

Never stroke or shadow numbers, even in SVG. Move labels off lines. Over rasters, choose ink by local contrast.

Keep signs visible. Use green for clear improvements and red for setbacks. Use a neutral color when direction has no inherent value.

Use lines for trends and moving averages. Try [bars with a line](CHART-EXAMPLES.md#bars-and-a-line) for discrete totals vs. a benchmark.

| Question | Starting point |
| --- | --- |
| What changed over time? | Use a line to follow a trend, such as the number of people waiting. Use bars to compare totals per interval, such as arrivals each hour. For additive breakdowns use an area for the total and stacked areas for its parts. Pass `Date` values to a time scale so uneven intervals stay proportional. Format calendar-year ticks as whole years without digit grouping, such as `1920`. Use markers to show observations on a line. |
| Which is larger? | Use horizontal bars for ranked names. Long names can leave space for only one value tick. Direct values or a few spaced ticks can help. |
| How does the mix change? | Stack disjoint parts with areas for trends or stacked bars for discrete periods. For shares, keep the denominator. If group size matters too, a Marimekko chart can encode it with variable-width rectangles. Distinguish missing values from zero. |
| Where do people leave? | Use a funnel for one population moving through stages. For quantities on branching paths, use a [Sankey](diagrams/SANKEY.md). Select a node to trace its paths. Select again or press Escape to clear. |
| How variable is it? | Show small samples as dots. Compare groups with box plots. For one distribution use a histogram. |
| Where do observations cluster? | Scatter for sparse pairs. For overlap use hexagonal bins or a density layer. |
| When is a pattern different by group? | Facet by row or column. Use cells for a matrix. For [maps](MAPS.md), project coordinates over geographic features with a shared projection. |

### Part-to-whole or time allocation

- Use compact metrics and one stacked chart of category allocation per period. Never substitute totals-only bars or duplicate it as a heatmap and totals chart.

### Authoring defaults

Annotate the chart so its main finding is apparent at a glance. Directly label important observations, explain meaningful regions and reference lines, and use visual emphasis to distinguish exceptions from context. Reserve hover for secondary detail.

## Bars and a line

Draw the line last. Start magnitude bars at zero. Use direct labels or a key. Reserve bars for categories or evenly spaced periods. For irregular intervals, use rectangles with real date bounds and line points at the measured instants on the same time scale. Leave uncovered time empty. For point observations without interval bounds use dots or a line, with nulls for missing readings.

For supply and demand, stack the sources of supply if useful and overlay one demand value per period. For a daily trend and its seven-day average, use two lines and leave the average blank until the first full window.

If the user requests an overlay with different units, label each axis with its units and match it to its series color. Crossings between independent scales have no quantitative meaning.

## Related plots and HTML colors

When panels share a left margin, allow for the longest formatted tick across all panels, tick padding and a row for any rotated title. Check minus signs and thousands separators at phone width.

Use a single color range across panels and keys.

## Grouping and controls

Breakdown changes how the selected chart draws the same filtered data. Keep the time buckets, overall totals, other charts and detail rows fixed. Restore the original chart on None.

- Unless asked otherwise, draw an additive trend as an area, then stack its disjoint parts when split. Stack bars within each period. Keep actual and target beside each other and split each separately.
- For unique people, if the two groups cover the population and their intersection is known per period, stack mobile only, both and desktop only. Subtract both from each group before adding the overlap once. Otherwise compare the overlapping groups separately.
- For rates, averages, percentiles, overlapping groups, signed comparisons or an explicit comparison request, use one line per group or grouped bars. Recompute each measure at the selected grain. Use facets only when separate panels are wanted.

Check that additive groups sum to the same total. Compute rates from counts and distinct counts from IDs at the chosen grain.

## Editable numbers

While someone types `0.5`, a number input can report `0` for `0.`. Writing `0` back can erase the decimal. Save validated numbers and apply changed values even when the field has focus.

## Custom SVG

When native marks cannot express the geometry, check the data, calculations, and coordinates offline. Label axes and units and leave room for the longest formatted label.

- Scope styles to the chart class so icons keep their own styles. Use `<line>` for straight segments. Set `fill="none"` on stroke-only paths and polylines so an open axis cannot fill in as a triangle. Preserve intentional fills.
- Provide a tooltip with the label, value, and units on the actual mark. Give decorative bands and leader lines `pointer-events: none`. For overlapping observations, group the values in one tooltip or let readers select a series to inspect each value.
- For canvas or other APIs that cannot parse CSS variables or `light-dark()`, resolve theme colors before drawing and redraw when the theme changes.

## Phone layouts

When a reference rule is close to a value label, put the target in the subtitle or a dedicated axis tick. A 320px phone with 16px gutters leaves a 288px chart before margins. Allow for the label’s full width and offset, including the sign. Keep the mark at its true value. Check both sides of a movable limit at phone width, including after edits and reload. If the line crosses a segment name, move the name outside the plot or keep it in the adjacent key or table.

Budget time labels against the width left after margins. A schedule with long event names may have room for only two or three clock ticks on a phone. Keep the requested time zone on the axis and in the tips.

## Worked examples of analytical composition

Borrow the reasoning where it fits the question and data. Respect an explicit request for a particular chart.

### British GP · What produced the lead change?

A gap shows who led. Lap gains show how the lead changed. Align the two tracks on a single lap axis. Use the same driver colors in the leader strip, traces and table. A single scrubber moves both readings. The pit-lap filter affects only the pace view so the race history stays true. Mark the pass on the gap line, where its timing can be checked.

### Model size · Where do two estimates disagree?

Plot each model once using two estimates of size in billions of parameters. Matching log scales put agreement on the diagonal. Label which estimate is larger on either side. Check that the estimates have independent supporting data and flag shared assumptions. Muted ratio bands show the degree of agreement. Whiskers on the selected model show uncertainty in the fits. Year uses color and evidence quality uses shape. Switching between active and total parameters recomputes both estimates for the same selection.

### Checkout · Why did a rate fall when every group improved?

Align the overall and audience rows. Compare before and after rates on a shared percentage scale. Show signed changes in a separate column on a zero-centered percentage-point scale. Keep the signs visible. For conversion, a red loss among green gains makes the reversal visible. Keep traffic shares neutral. A control holds either period’s audience mix fixed so readers can test whether the reversal survives. Show the calculation beside the comparison. A mix shift alone cannot establish causality.
