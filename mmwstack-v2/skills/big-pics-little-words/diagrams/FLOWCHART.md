# Flowchart

**Best for:** decision logic, algorithms, user-facing branching flows ("Should I…?"), onboarding routing, support-triage trees.

## Layout conventions

- Shape carries type, not color:
  - **Oval** (`rx=20`) — start / end
  - **Rectangle** (`rx=6`) — step / action
  - **Diamond** — decision (≤3 exits)
  - **Small filled ink dot** (`r=4`) — merge point where branches rejoin
- Flow runs top→down. From a diamond, conventional exits: Yes to the right, No below — but label every outgoing arrow regardless.
- If two arrows must cross, use a small arc jump on one so the crossing is readable.

**Example.** A request starts at intake. “Approved?” sends Yes to implementation and No to revision. Rejoin only when both routes share the same next step.

**Check.** Follow every labeled exit. A condition that stops work needs a reachable outcome.

[Original example · Should you write this as a skill?](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-flowchart.html)
