# Steer with principle names

The main chat finds principle triggers in [mmw-mode](../../skills/mmw-mode/SKILL.md#principles). Coding delegates receive the same triggers through the [generated principles index](../../skills/mmw-mode/references/principles-index.md). At a decision the agent applies the relevant rule and opens the full text when it needs the guidance. For example, when two fixes based on one assumption fail the same check, the agent looks for a way to test the assumption.

You can steer with any principle name below. Skills also link directly to rules that apply at a specific step.

## Steering in practice

Say the agent is about to bolt a new adapter onto three existing ones:

```text
use subtract before you add. delete the unused adapters first if the behavior checks still pass.
```

Say it claims success because the build passed:

```text
apply prove it works. run the real import flow and show me the written records.
```

Say two parallel attempts are about to write to the same branch:

```text
separate before serializing shared state. give each attempt its own worktree, no locks.
```

## The principles, briefly

The core principles decide how much to build and when to rethink the design:

- [principle-first-principles-thinking](../../skills/mmw-mode/references/principles/first-principles-thinking.md) examines an open choice or material conflict. Test which constraints are binding and whether both requirements can hold at different times, under different conditions, or for different actors.
- [principle-baseline-is-the-contract](../../skills/mmw-mode/references/principles/baseline-is-the-contract.md) preserves what an approved spec, prototype, or answer actually settled. A timing prototype can settle a timing decision without setting the UI.
- [principle-attack-the-premise](../../skills/mmw-mode/references/principles/attack-the-premise.md) looks for an observation that could disprove a shared assumption when successive fixes fail the same check or rules materially conflict.
- [principle-subtract-before-you-add](../../skills/mmw-mode/references/principles/subtract-before-you-add.md) asks what can be removed independently before changing the structure or adding a mechanism. A preventive guard earns its place when a concrete risk calls for it.
- [principle-minimize-reader-load](../../skills/mmw-mode/references/principles/minimize-reader-load.md) weighs the layers and hidden state a reader must trace when deciding whether to extract, combine, or keep an abstraction.
- [principle-start-from-what-exists](../../skills/mmw-mode/references/principles/start-from-what-exists.md) checks nearby code for local changes. Project history helps when an earlier decision affects the choice. Open designs with substantive tradeoffs call for external precedents as well.
- [principle-build-the-lever](../../skills/mmw-mode/references/principles/build-the-lever.md) uses a tool for repeatable work when it saves effort or reduces risk. Check a representative result before applying the tool in bulk. A one-time migration can reject a repeat to avoid writing twice.

The architecture principles decide where state, validation, and compatibility live:

- [principle-model-the-domain](../../skills/mmw-mode/references/principles/model-the-domain.md) uses data structures that express the domain's rules and make invalid states harder to represent.
- [principle-boundary-discipline](../../skills/mmw-mode/references/principles/boundary-discipline.md) gives the interface responsibility for validating external input and handling errors. A change in permissions, time, or revision can invalidate an earlier check.
- [principle-separate-before-serializing-shared-state](../../skills/mmw-mode/references/principles/separate-before-serializing-shared-state.md) gives concurrent writers separate destinations when possible. A single owner can combine independent results.

The verification principles define what counts as proof:

- [principle-read-before-you-conclude](../../skills/mmw-mode/references/principles/read-before-you-conclude.md) traces the full path when a conclusion depends on authorization, a cross-file guarantee, or a handoff. Label any inference that depends on material you did not read.
- [principle-prove-it-works](../../skills/mmw-mode/references/principles/prove-it-works.md) uses current, direct evidence of the result. Read back an asynchronous or unconfirmed write when the saved state is part of the claim.
- [principle-name-the-silent-failure](../../skills/mmw-mode/references/principles/name-the-silent-failure.md) names a specific failure the existing check could mistake for success and chooses an observation that distinguishes the two.
- [principle-fix-root-causes](../../skills/mmw-mode/references/principles/fix-root-causes.md) tests competing explanations against the reproduction, including code, checks, configuration, and runtime state. A temporary measure can limit damage while the cause is investigated.
- [principle-sequence-verifiable-units](../../skills/mmw-mode/references/principles/sequence-verifiable-units.md) orders work by what must be verified together and what can be checked separately. A migration may need both interfaces to work until the last caller moves.
- [principle-test-behavior-not-implementation](../../skills/mmw-mode/references/principles/test-behavior-not-implementation.md) asserts what the code's users can observe, so a test fails when that behavior breaks and survives a change to the internals.
- [principle-explain-the-number](../../skills/mmw-mode/references/principles/explain-the-number.md) checks whether a measurement supports the decision based on it. Use [benchmark-checklist](../../skills/benchmark-checklist/SKILL.md) for new performance measurements.

The delegation principles keep parallel work sane:

- [principle-guard-the-context-window](../../skills/mmw-mode/references/principles/guard-the-context-window.md) keeps large inputs from crowding out the active decision. Use the excerpt that answers the question and reference existing evidence where available.

The meta principles guide the material you hand to people or agents.

- [principle-self-explanatory](../../skills/mmw-mode/references/principles/self-explanatory.md) makes every claim, reference, and distilled rule stand on its own without shared chat context or mental translation, eliminating exophoric references, unanchored anaphora, unexpanded shorthand, and abstract nominalizations.
- [principle-files-describe-the-present](../../skills/mmw-mode/references/principles/files-describe-the-present.md) keeps code and working docs about the current system, with approved targets in specs and tickets and change history in decision records, changelogs, and commits.

Don't memorize the list. Skim it now, then come back when you catch the agent doing something a name here would have prevented. That's how the vocabulary sticks.

Next: [Make it yours](./09-make-it-yours.md).
