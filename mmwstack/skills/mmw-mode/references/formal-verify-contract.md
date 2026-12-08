# Formal verification contract

Single source of truth for project-local formal verification during planning, implementation, and independent PR verification.

## Matching skills

A matching project `formal verification skill` is `formal-verify-<area>` or any differently named project skill covering the affected `covered code` or guarded state. Whenever a change touches `covered code` or guarded state, invoke every matching skill alongside `verify-<app>` at equal weight.

## Write-side contract

1. Sync the `model`, `formal verification harness`, and `coverage record` in the PR for moved, split, renamed, or newly guarded code. Leave `sync commit` un-advanced inside an open PR because pre-merge SHAs are not settled on trunk.
2. Change a `property` only for an `intended change to a promise` backed by cited evidence (doc comment, tests, changelog, or commit message).
3. Prove `broken variant` failure after any `model` or `formal verification harness` update so the check is proven able to fail rather than passing vacuously.
4. Rerun the `formal check` until it passes, and record the command, result, `bound` and `assumption` values, `broken variant` check, and [statechart](../../statechart/SKILL.md) output for TLA+ models in PR `## Verification`.

## Verifier-side contract

Run every matching `formal verification skill` at equal weight alongside `verify-<app>`, audit the diff against the `model`, `formal verification harness`, and `coverage record`, inspect `broken variant` detection when a model or harness changed, and issue `FAIL` on any `property` violation, unmodeled `verification drift`, or unauthorized weakening of a `property`, `bound`, or `assumption`.

## Planning and ticket contract

- **Spec.** Record any `intended change to a promise` on `covered code` in `Testing Decisions`, naming the matching skill, prior promise, and new promise. A spec does not create `verify-<app>` or a `formal verification skill` and does not edit `features/` maps, models, or formal verification harnesses.
- **Plan.** Name every matching skill, affected `property` or `formal check`, bounds, sync requirement, and check command in `Verification`, `Boot recipe`, and `Verify`. Record any uncheckable `bound` or `assumption` gap as a risk in Appendix C.
- **Execution ticket.** Name every matching skill and each affected `property` or `formal check`, and bind the writer to the [Write-side contract](#write-side-contract).
