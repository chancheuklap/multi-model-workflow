# Deployment

**Best for:** where the software actually *runs* — hosts, VMs, pods, and managed services placed inside environment or network-boundary zones, with replica counts and versioned artifacts called out. Architecture answers "what talks to what"; deployment answers "what is installed on which host, in which environment, behind which network boundary, at how many replicas." If the diagram has no physical-placement decision to show — no zone boundary, no replica count, no version that matters — use Architecture instead; redrawing the logical architecture with hostnames bolted on is the most common deployment anti-pattern.

Nest deployed artifacts inside the host, managed service or pod that runs them, and group hosts by environment or network zone. Label replica counts and network paths.

**Example.** In production two web replicas reach one managed database through a private endpoint. Keep the staging host in another zone.

**Check.** Every artifact is placed on its actual runtime. Check each protocol, replica count and boundary.

[Original example · Checkout service · Deployment](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-deployment.html)
