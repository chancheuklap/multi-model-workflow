# Org Chart / Responsibility Map

**Best for:** human teams, agent teams, support escalation maps, role ownership, routing maps, and any hierarchy where the reader needs to know *who owns what* rather than just parent → child structure.

- Put the accountable owner or entry point at the root.
- Tier 1 nodes are departments, pods, queues, or primary routing buckets. Keep them horizontally aligned.
- Use orthogonal connectors: vertical drop from parent → horizontal bus → vertical drops to children. No diagonal lines.
- Each node should answer three questions when space allows:
  1. **Name** — human-readable role/person/agent in the `node-name` role.
  2. **How to invoke** — Slack handle, queue, issue prefix, or trigger in the `sublabel` role.
  3. **Scope** — 2–4 terse ownership words, not a paragraph.

**Example.** Intake routes requests to support or engineering. Each team has an accountable lead and a named escalation path.

**Check.** Keep reporting lines and escalation routes distinct. Verify each assignment against an owner record.

[Original example · Agent team responsibility map](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-org-chart.html)
