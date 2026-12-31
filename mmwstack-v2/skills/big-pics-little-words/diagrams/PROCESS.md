# Process

**Best for:** sequential business processes with multiple actors/divisions where the reader needs to see *who* does *what*, *what data* enters and leaves each step, and *which tools* are used — not just the step order. Covers responsibility audits, data-quality gate reviews, cross-divisional handoff maps, and end-to-end workflow documentation.

Prefer swimlane (simpler) when the data types and tools don't matter. Prefer process when each step's input/output payload and responsible team must be legible at a glance. Prefer **Service blueprint** (Service Blueprint) when the claim is onstage vs offstage across stages — a line of visibility, not sequential handoffs.

Place actions in the responsible lanes by stage. Pair each action with its tool, input and output. Use distinct connectors for data handoffs and orchestration triggers.

**Example.** A scheduler starts extraction. A worker writes a file. An analyst uses that file to publish a report.

**Check.** At every handoff the output of one step matches the input of the next.

[Original example · Order fulfillment · Process](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-process.html)
