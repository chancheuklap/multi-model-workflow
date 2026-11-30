### Autonomous run

**You own the exit condition. Define done, then drive to it without stopping.**

1. State the exit condition as a checkable predicate before the first iteration (tests green, repro fixed, all N PRs merged, pixel-diff zero).
2. Arrange the next check before waiting. If the run must continue after disconnection, use a wake-up that survives it. If checks stop when this session closes, tell the user. For an event to watch (CI, a merge, a ref advancing), set an event notification and a long time-based heartbeat. With no event to watch, set a fixed-interval heartbeat sized to when the result is worth re-checking.
3. Each iteration makes the smallest change the evidence justifies, verifies it against the predicate, commits if it advanced, discards changes that didn't help. Belt-and-suspenders that "might help" gets reverted, not left to ride.
   Sequence the work via the [principle-sequence-verifiable-units](../references/principles/sequence-verifiable-units.md) principle skill, verifying each unit before the next instead of batching checks at the end, and keep repeated state-changing loop steps safe across crashes and retries via [principle-make-operations-idempotent](../references/principles/make-operations-idempotent.md).
4. Mid-run discoveries that support the goal are yours. Address broken skills, related bugs, flaky verifiers, review noise, tooling failures, orphaned follow-ups, and fixable drift yourself via [mmw-mode](../SKILL.md). Record an out-of-band fix on its own execution ticket and open its PR for that ticket. Do not ask the user to take over reversible work. Surface only irreversible actions, genuine product or preference calls no experiment can settle, or a real dead end. Keep the predicate as the main drive, and return to it after each side fix.
5. Checkpoint every iteration via the [show-me-your-work](../../show-me-your-work/SKILL.md) skill, a row for what changed and whether the predicate moved.
6. Stop when the predicate is met. A plateau is not a stop, so keep going and pivot your approach to push past it. Surface a genuine dead end rather than spinning, and never relax the predicate to declare victory.

**Reply:** the exit condition, iterations run, what landed, what was discarded, final predicate state.
