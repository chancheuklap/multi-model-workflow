# Steer with principle names

The main chat sees the trigger conditions in [mmw-mode](../../skills/mmw-mode/SKILL.md#principles). Coding delegates use the [same triggers](../../skills/mmw-mode/references/principles-index.md) without loading the main chat's workflow. When a condition arises, the agent reads the full rule before deciding. For example, a second failed fix can trigger a fresh look at the assumption behind both attempts.

This guide lists every principle, including three engineering rules linked directly from skills (`minimize-reader-load`, `boundary-discipline`, and `test-behavior-not-implementation`). You can steer with any name here.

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

- [principle-first-principles-thinking](../../skills/mmw-mode/references/principles/first-principles-thinking.md) separates hard constraints and the desired outcome from conventions and assumed means, separates conflicting requirements before compromising, and integrates new requirements as foundational instead of bolting them on.
- [principle-baseline-is-the-contract](../../skills/mmw-mode/references/principles/baseline-is-the-contract.md) preserves what an approved spec, prototype, or answer actually settled. A timing prototype can settle a timing decision without setting the UI.
- [principle-attack-the-premise](../../skills/mmw-mode/references/principles/attack-the-premise.md) tests the shared premise when two or more fixes based on the same assumption fail the same check and steps up the escalation ladder when patches or rules stop converging.
- [principle-subtract-before-you-add](../../skills/mmw-mode/references/principles/subtract-before-you-add.md) removes independent dead weight first, ships the smallest change with one source of truth, avoids throwaway compatibility shims after migration, and asks which failure or requirement justifies a new guard.
- [principle-minimize-reader-load](../../skills/mmw-mode/references/principles/minimize-reader-load.md) reduces the layers and hidden state a reader must trace. A helper earns its place through reuse, a complex boundary, or a name that makes the caller clearer.
- [principle-start-from-what-exists](../../skills/mmw-mode/references/principles/start-from-what-exists.md) checks local capabilities, GitHub issues, pull requests, and commit history before adding code or tools. For open designs, study external solutions even if the local code works. Explain why reuse, extension, or a new build fits.
- [principle-build-the-lever](../../skills/mmw-mode/references/principles/build-the-lever.md) reuses or builds a script that does or proves the work when it saves effort or reduces risk. Check a representative input against a known result before applying the tool in bulk.

The architecture principles decide where state, validation, and compatibility live:

- [principle-model-the-domain](../../skills/mmw-mode/references/principles/model-the-domain.md) encodes repeated rules and types in one structure (branded primitives, exhausted unions, schema-derived types, state machines, registries), not scattered conditionals.
- [principle-boundary-discipline](../../skills/mmw-mode/references/principles/boundary-discipline.md) parses and validates untyped external input at its boundary, trusts internal domain types, and catches errors where they can be handled or translated for the caller.
- [principle-separate-before-serializing-shared-state](../../skills/mmw-mode/references/principles/separate-before-serializing-shared-state.md) removes the sharing before adding coordination.

The verification principles define what counts as proof:

- [principle-read-before-you-conclude](../../skills/mmw-mode/references/principles/read-before-you-conclude.md) checks what the source and its callers actually establish before you change a file or make a claim about it.
- [principle-prove-it-works](../../skills/mmw-mode/references/principles/prove-it-works.md) checks a finding against the current artifact, reads back asynchronous or unconfirmed writes from the system of record, and verifies the actual result before declaring work done.
- [principle-name-the-silent-failure](../../skills/mmw-mode/references/principles/name-the-silent-failure.md) names how getting a workflow wrong looks indistinguishable from success (money, crash recovery, installed-base contracts, security defaults, formal checks) and specifies the observation that separates them.
- [principle-fix-root-causes](../../skills/mmw-mode/references/principles/fix-root-causes.md) tests competing explanations against the reproduction. A failing check can expose a fault in the code or in the check itself.
- [principle-sequence-verifiable-units](../../skills/mmw-mode/references/principles/sequence-verifiable-units.md) cuts narrow verifiable vertical slices and verifies each unit before dependent work starts. Independent units can proceed in parallel. Demonstrate the failure before fixing a bug and follow the Bug fix playbook for commits.
- [principle-test-behavior-not-implementation](../../skills/mmw-mode/references/principles/test-behavior-not-implementation.md) asserts what the code's users can observe, so a test fails when that behavior breaks and survives a change to the internals.
- [principle-explain-the-number](../../skills/mmw-mode/references/principles/explain-the-number.md) distinguishes counts, existing results, new performance measurements and model evaluations. Use [benchmark-checklist](../../skills/benchmark-checklist/SKILL.md) for new performance measurements.

The delegation principles keep parallel work sane:

- [principle-guard-the-context-window](../../skills/mmw-mode/references/principles/guard-the-context-window.md) uses a focused excerpt when it answers the question. For a delegated read, the subagent returns only its findings, sources and uncertainties to its parent agent.

The meta principles guide the material you hand to people or agents.

- [principle-self-explanatory](../../skills/mmw-mode/references/principles/self-explanatory.md) makes every claim, reference, and distilled rule stand on its own without shared chat context or mental translation, eliminating exophoric references, unanchored anaphora, unexpanded shorthand, and abstract nominalizations.
- [principle-files-describe-the-present](../../skills/mmw-mode/references/principles/files-describe-the-present.md) keeps code and working docs about the current system, with approved targets in specs and tickets and change history in decision records, changelogs, and commits.

Don't memorize the list. Skim it now, then come back when you catch the agent doing something a name here would have prevented. That's how the vocabulary sticks.

Next: [Make it yours](./09-make-it-yours.md).
