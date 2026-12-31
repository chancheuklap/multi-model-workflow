# Service Blueprint

**Best for:** showing how a service actually runs across a few stages — what the customer does, what they can see, and what stays hidden. The **line of visibility** is the load-bearing element: customer and frontstage actions sit above it, backstage and support sit below it, on one shared stage grid. Use it when the reader needs to see that a failure is a billing job, a queue, or a fraud check even though the customer row still looks like a simple retry.

- **Orientation:** stages as equal columns (left → right in narrative order), layers as labeled rows (top → bottom). No connector arrows in this version — that is swimlane territory.
- **The grid is a census, not a flow chart.** Stage order is the sequence. Wait times and system names are cell text, not edges.
- **Required layers are complete.** Every stage has a customer cell, a frontstage cell, and a backstage cell. An empty slot still occupies its column and says so.
- **The visibility line is checkable.** It spans the plot, sits in the frontstage/backstage gap, and its stroke clears 3:1 against paper.

Align customer, frontstage and backstage actions by stage. Draw the visibility boundary immediately below frontstage actions.

**Example.** At checkout the buyer submits payment, the interface shows a receipt, and the service records the transaction behind the scenes.

**Check.** Every stage accounts for all three layers. Mark a genuinely absent action separately from missing evidence.

[Original example · Trial to paid — what the customer never sees · Service blueprint](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-service-blueprint.html)
