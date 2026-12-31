# Timeline

**Best for:** release history, project milestones, incident timelines, roadmaps, changelog visualizations.

- Horizontal hairline baseline across the middle (`stroke-width=1`).
- Tick marks at time boundaries (quarters, months, sprints) with date labels below in the `arrow-label` role.
- Events: small filled circles (`r=4`) on the baseline. Labels alternate above and below to prevent collision, connected to the circle with a 1px hairline drop.
- Major milestones: `accent` circle (`r=6`) + bold `node-name`-role label.
- Time scale must be honest: if intervals are non-equal, space the circles non-equally. Don't fake linear spacing for aesthetics. Break the axis visibly if a region is too dense.

**Example.** A launch on Monday, a patch on Tuesday and a review on Friday place the final gap at three times the first.

**Check.** Validate positions against dates. Distinguish a point event from a duration.

[Original example · Product milestones · Timeline](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-timeline.html)
