# Loop

**Best for:** reinforcing cycles, flywheels, feedback loops, and operating loops — anything where the last step feeds the first and a shared hub accumulates state. Use Loop when the reader must see both motions at once: work advances clockwise around the ring, while each pass writes durable state back to one common center.

Place successive steps around a ring. Put the accumulated state in the hub. Use solid directional arcs around the ring and separate dashed spokes for write-back.

**Example.** Observe → adjust → deploy → observe. Store the measured results in the shared history.

**Check.** Verify the last step changes a later iteration and that every spoke represents a real update.

[Original example · The self-improving loop](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-loop.html)
