# Sequence work into verifiable units

Order work as small units that each end in a state you can check. Verify each prerequisite before starting work that needs its result. Run independent units in parallel when they can be isolated. For behavior-preserving edits, keep the checks green at each unit boundary.

Prefer narrow vertical slices (tracer bullets cutting end to end through schema, logic, interface, and tests) over horizontal single-layer tickets that cannot be demonstrated on their own. Reserve expand-contract sequencing for wide refactors whose blast radius prevents a single green slice. When a sequence of changes can only pass its checks together, keep those steps in one unit and verify the combined result.

In a manual sweep or migration, each unit is a bracket (known-good state, one change, run the check, proceed). For a proved deterministic tool sweep, verify a pilot unit first, then run the batch and verify the combined result.

Establish the baseline before the treatment. For a bug fix, reproduce the failure before changing behavior. Use [write-tests](../../../write-tests/SKILL.md) for regression evidence. Keep the reproduction and fix in one verified unit even when review requests separate commits.
