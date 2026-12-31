# Gantt Chart

**Best for:** project plans and roadmaps — tasks with explicit start and end dates, grouped into phases. Use when the reader needs to see temporal overlap, parallel tracks, and milestone sequencing at a glance.

- **Phase grouping:** a subtle zone rect (same pattern as architecture zone) behind each phase's rows, with an eyebrow label in the top-left margin. Use `ink @ 0.02` fill, `ink @ 0.10` stroke.
- **Today / milestone marker:** optional vertical dashed line in `muted` at the current week x-position.

Place tasks on rows and align start and end dates to one shared time axis. Show dependencies between the affected bars.

**Example.** A review depends on delivery of the draft. Testing and publication preparation may overlap if their prerequisites are met.

**Check.** Check durations and milestone dates on the same scale. Flag a dependent task starting before its prerequisite finishes.

[Original example · Q2 product launch · Gantt](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-gantt.html)
