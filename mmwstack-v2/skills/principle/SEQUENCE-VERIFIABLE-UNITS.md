# Sequence work into verifiable units

Order work as small units that each end in a state you can check. Verify each prerequisite before starting work that needs its result. Run independent units in parallel when they can be isolated. For behavior-preserving edits, keep the checks green at each unit boundary.

Prefer narrow vertical slices (tracer bullets cutting end to end through schema, logic, interface, and tests) over horizontal single-layer tickets that cannot be demonstrated on their own. Reserve expand-contract sequencing for wide refactors whose blast radius prevents a single green slice. When a sequence of changes can only pass its checks together, keep those steps in one unit and verify the combined result.

In a manual sweep or migration, each unit is a bracket (known-good state, one change, run the check, proceed). For a proved deterministic tool sweep, verify a pilot unit first, then run the batch and verify the combined result.

Deliver in the order that proves the work: prove a bug test fails for the expected reason before applying the fix, then commit the green fix and test together (or stage separate repro and fix commits in the same verified unit when review asks for it). When a failing test is impractical, call the Skill tool with "write-tests" and follow **When a failing test is impractical** for regression evidence. Establish the baseline before the treatment.
