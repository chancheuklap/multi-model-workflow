# Sequence work into verifiable units

Order work as small units that each end in a state you can check. Verify each unit before starting the next. For behavior-preserving edits, keep the checks green at every step.

Prefer narrow vertical slices (tracer bullets cutting end to end through schema, logic, interface, and tests) over horizontal single-layer tickets that cannot be demonstrated on their own. Reserve expand-contract sequencing for wide refactors whose blast radius prevents a single green slice.

In a manual sweep or migration, each unit is a bracket (known-good state, one change, run the check, proceed). For a proved deterministic tool sweep, verify a pilot unit first, then run the batch and verify the combined result.

Deliver in the order that proves the work: prove a bug test fails for the expected reason before applying the fix, then commit the green fix (or land a separate repro commit when review asks for it). Land the subtraction before the reshape, and the baseline before the treatment. Each commit lands on its own.
