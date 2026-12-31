# DP integration

**Best for:** the integration topology of a data platform — which source systems plug in, which consumer surfaces plug out, and which protocol each one speaks. Hub-and-spoke layout wrapped in an explicit **Data platform** layer; no time/phase axis.

Use when the question is *"what surfaces does this platform expose, and over what wire?"* rather than *"how does data move through phases?"*.

| Edge kind | Exit side of source | Entry side of target |
|---|---|---|
| Source → platform component | **right** of source | **left** of target |
| Platform → platform (same row) | **right** | **left** |
| Bar → row node (vertical drop) | **bottom** of bar at `node_cx(target)` | **top** of target |
| Platform → consumer | **right** of source platform component | **left** of consumer |

Group sources on the left, platform components in the center and consumers on the right. Label protocols where they cross the platform boundary.

**Example.** A vendor pushes files over SFTP. An internal warehouse ingests them. Analysts query the warehouse through SQL.

**Check.** Verify the real endpoint and transfer direction at each boundary.

[Original example · Generic data platform · Integration topology](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-dp-integration.html)
