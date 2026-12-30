# Attack the Premise

When fixes that share a premise repeatedly fail the same check, or when rules materially conflict, test the premise or the layer you are editing before adding another patch.

- Write the premise down as the one sentence every failed attempt assumed.
- Test it before the next fix. Find an observation that would come out differently if the premise were false, and make it. Look at how the failures are distributed, not only at how large they are.
- If the evidence contradicts the premise, look for what the failures share that it did not predict. If one part always lands on the losing side, change what puts it there instead of adding a mechanism that cleans up after it.

If the same failure persists at one level, step up one rung:

1. **Parameter.** Tune values, thresholds, or wording.
2. **Rules and structure.** Reorder competing rule priorities or split mixed responsibilities.
3. **Goal and standard.** Define an observable acceptance bar, or lock a reference example before editing further.
4. **Premise.** Reframe the problem itself under [principle-first-principles-thinking](first-principles-thinking.md).

Investigate unrelated failures separately. Changing an approved goal or acceptance criterion requires a decision from its owner.
