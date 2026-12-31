# Fishbone / Ishikawa (root-cause)

**Best for:** structured root-cause analysis. One observed effect, causes grouped by category, sub-causes hanging off each category. The standard artefact of an incident post-mortem — use it when a reader needs to see *what was investigated*, not just the conclusion.

- **Bones.** Category lines are straight diagonals at a fixed **60°** to the spine, alternating above and below, evenly spaced along it. Each bone carries its category name at the outer end in a small tag-style box (`rx=4`, not a pill) — `node-name` role, 12px, weight 600.
- **Sub-causes.** Short horizontal ticks (32px, `soft`) branch off each bone at fixed points along its length, each with a sub-cause label in the `sublabel` role at 12px sitting past the open end of the tick.

Run a horizontal spine toward the observed effect. Group potential causes on alternating diagonal bones. Mark a cause as confirmed only when supported by evidence.

**Example.** A slow checkout can involve the client, payment service or database. Attach queue wait to the service bone and lock contention to the database bone.

**Check.** Distinguish observations, hypotheses and confirmed causes. A plausible group alone proves no cause.

[Original example · Checkout p99 latency · Root-cause fishbone](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-fishbone.html)
