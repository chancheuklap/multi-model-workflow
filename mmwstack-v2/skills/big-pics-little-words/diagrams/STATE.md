# State Machine

**Best for:** finite state logic — order status, auth state, connection lifecycle, form wizard, job queue status — and the `Lifecycle phase map` pattern when one subject's progress, waits, retries, cancellation, and outcomes are the story.

## Routing distinctions

- Use **Sequence** for time-ordered messages between actors, including request/message lifecycles.
- Use ordinary **State Machine** for dense transition logic where events, guards, and legal transitions dominate.
- Use the **Lifecycle phase map** semantic pattern for one subject moving through primary phases with separate wait/recovery and terminal-outcome bands.

## Layout conventions

- States are rounded rectangles (`rx=8`), labeled in the `node-name` role.
- **Start**: filled ink dot (`r=6`). **End**: ringed dot (outer `r=8` outline, inner filled `r=5`).
- Transitions: curved arrows labeled in the `arrow-label` role as `event [guard] / action` (omit sections you don't need).
- Self-loops curve above the state.
- Orient along the dominant flow direction (left→right or top→down); rearrange before crossing transitions.

**Example.** Draft → Submitted on submit. Submitted → Draft on return for changes. Submitted → Published on approval with release permission.

**Check.** Trace one success and one retry or rejection. Each edge identifies the event and any condition required for the transition.

[Original example · Article lifecycle · State machine](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-state.html)
