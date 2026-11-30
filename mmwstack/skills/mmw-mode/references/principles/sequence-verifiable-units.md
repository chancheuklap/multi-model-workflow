# Sequence work into verifiable units

Order work as small units that each end in a state you can check. Verify each unit before starting the next. For behavior-preserving edits, keep the checks green at every step.

Prefer narrow vertical slices (tracer bullets cutting end to end through schema, logic, interface, and tests) over horizontal single-layer tickets that cannot be demonstrated on their own. Reserve expand-contract sequencing for wide refactors whose blast radius prevents a single green slice.

In a sweep, migration, or run of similar edits, each unit is a bracket (known-good state, one change, run the check, proceed). Run the per-unit check even when a tool does the edits.

Deliver in the order that proves the work. Land the failing test first, then the fix. The repro commit must fail for the expected reason, and the fix must make it pass. Land the subtraction before the reshape, and the baseline before the treatment. Each commit lands on its own.
