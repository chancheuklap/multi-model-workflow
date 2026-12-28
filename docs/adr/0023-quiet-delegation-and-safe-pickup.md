# Wait on native events and preserve the assignment across recovery

[Execution ticket #2019](https://github.com/chancheuklap/multi-model-workflow/issues/2019) · [Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007)

Native hosts differ in when they deliver completions and whether they can wake or close an assignment. A routine audit that reads unfinished work can duplicate an assignment even when nobody touches the same branch. A queued wake can arrive after stop, hold, pause or transfer.

Keep each accepted assignment exclusive. Prefer native waits and events. Where events are insufficient, reuse one mission wake with a 30-minute fallback. Each immediate parent handles requests and credible faults in its own children. The coordinator observes existing assignment and operator records before acting on a wake. Treat unknown identity, disposition or prior writes as a recovery question, never a new grant. On a material automatic update use the last delivered update as the comparison point. Manual ketchup retains the requested history.

Use the existing checkpoint, native dispatch and PR records with [admission](0021-autopilot-frontier-and-admission.md) and [verification limits](0020-autopilot-verification-opportunities.md). Keep the original grant, ownership claims, pending operations and spent opportunities on pickup, including rollback and authorized host transfer. Verify existing wake and writer disposition before replacement. Shipping owns interrupted post-merge delivery. No persistent scheduler or second task store is required.
