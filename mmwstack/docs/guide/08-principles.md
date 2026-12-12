# Steer with principle names

mmwstack ships 26 principles as leaf references under [mmw-mode](../../skills/mmw-mode/SKILL.md) (`references/principles/`). [mmw-mode](../../skills/mmw-mode/SKILL.md#principles) indexes the 22 counter-default triggers at the start of every task, applies the ones the task triggers, and names each applied principle in its reply along with the decision it changed. The remaining 4 baseline engineering leaves (`minimize-reader-load`, `boundary-discipline`, `make-operations-idempotent`, `test-behavior-not-implementation`) stay in `references/principles/` for direct skill links and explicit operator steering.

The mode index says when each counter-default rule applies, and this guide catalogs all 26. You can steer with any name here. The agent reads the full leaf reference when the task calls for it, including when another skill links it.

## Steering in practice

Say the agent is about to bolt a new adapter onto three existing ones:

```text
use subtract before you add. delete the obsolete adapters first, then design what's left.
```

Say it claims success because the build passed:

```text
apply prove it works. run the real import flow and show me the written records.
```

Say two parallel attempts are about to write to the same branch:

```text
separate before serializing shared state. give each attempt its own worktree, no locks.
```

Each phrase lands because the rule behind it is specific. The agent still has to say, in its reply, which decision the rule changed. A principle citation with no decision behind it means the agent named the rule without applying it.

## The 26, briefly

The core principles decide how much to build and when to rethink the design:

- [principle-first-principles-thinking](../../skills/mmw-mode/references/principles/first-principles-thinking.md) keeps the operator's goal fixed while testing assumptions, implicit constants, and decidability, and integrates new requirements cleanly instead of bolting them on.
- [principle-baseline-is-the-contract](../../skills/mmw-mode/references/principles/baseline-is-the-contract.md) preserves what an approved spec, prototype, or answer actually settled. A timing prototype can settle a timing decision without setting the UI.
- [principle-attack-the-premise](../../skills/mmw-mode/references/principles/attack-the-premise.md) tests the shared premise after repeated failed fixes and steps up the escalation ladder when patches or rules stop converging.
- [principle-subtract-before-you-add](../../skills/mmw-mode/references/principles/subtract-before-you-add.md) removes dead weight first, ships the smallest change with one source of truth, avoids throwaway compatibility shims during planned migrations, and asks which failure or requirement justifies a new guard.
- [principle-minimize-reader-load](../../skills/mmw-mode/references/principles/minimize-reader-load.md) reduces the layers and hidden state a reader must trace. A helper earns its place through reuse, a complex boundary, or a name that makes the caller clearer.
- [principle-start-from-what-exists](../../skills/mmw-mode/references/principles/start-from-what-exists.md) looks for an implementation you could use or extend before you start a new one.
- [principle-build-the-lever](../../skills/mmw-mode/references/principles/build-the-lever.md) builds the script that does or proves the work, so a reviewer can rerun it. When an agent keeps doing the same thing by hand, have it write the tool or skill it wishes it had. If a script can do a step the same way every time, use the script, and save agents for the judgment calls.

The architecture principles decide where state, validation, and compatibility live:

- [principle-model-the-domain](../../skills/mmw-mode/references/principles/model-the-domain.md) encodes repeated rules and types in one structure (branded primitives, exhausted unions, schema-derived types, state machines, registries), not scattered conditionals.
- [principle-boundary-discipline](../../skills/mmw-mode/references/principles/boundary-discipline.md) parses and validates untyped external input at its boundary, trusts internal domain types, and catches errors where they can be handled or translated for the caller.
- [principle-make-operations-idempotent](../../skills/mmw-mode/references/principles/make-operations-idempotent.md) converges retries on the same end state.
- [principle-separate-before-serializing-shared-state](../../skills/mmw-mode/references/principles/separate-before-serializing-shared-state.md) removes the sharing before adding coordination.

The verification principles define what counts as proof:

- [principle-read-before-you-conclude](../../skills/mmw-mode/references/principles/read-before-you-conclude.md) checks what the source and its callers actually establish before you change a file or make a claim about it.
- [principle-prove-it-works](../../skills/mmw-mode/references/principles/prove-it-works.md) checks a finding against the current artifact, reads back saved external records from the system of record, and verifies the actual result before declaring work done.
- [principle-name-the-silent-failure](../../skills/mmw-mode/references/principles/name-the-silent-failure.md) names how getting a workflow wrong looks indistinguishable from success (money, crash recovery, installed-base contracts, security defaults, formal checks) and specifies the observation that separates them.
- [principle-fix-root-causes](../../skills/mmw-mode/references/principles/fix-root-causes.md) tests competing explanations against the reproduction. A failing check can expose a fault in the code or in the check itself.
- [principle-sequence-verifiable-units](../../skills/mmw-mode/references/principles/sequence-verifiable-units.md) cuts narrow verifiable vertical slices and gives each unit its own check. A test commit proves it can reproduce the failure before the fix makes it pass.
- [principle-test-behavior-not-implementation](../../skills/mmw-mode/references/principles/test-behavior-not-implementation.md) asserts what the code's users can observe, so a test fails when that behavior breaks and survives a change to the internals.
- [principle-explain-the-number](../../skills/mmw-mode/references/principles/explain-the-number.md) checks what limits a performance number or what an eval actually tested across trials. [benchmark-checklist](../../skills/benchmark-checklist/SKILL.md) covers the performance procedure.

The delegation principles keep parallel work sane:

- [principle-guard-the-context-window](../../skills/mmw-mode/references/principles/guard-the-context-window.md) uses a focused excerpt when it answers the question. For a delegated read, the subagent returns only its findings and their sources to its parent agent.
- [principle-fresh-eyes-beat-self-review](../../skills/mmw-mode/references/principles/fresh-eyes-beat-self-review.md) isolates review, verification, eval grading, and retry or fix rounds in a fresh context to eliminate self-review bias and anchoring.
- [principle-never-block-on-the-human](../../skills/mmw-mode/references/principles/never-block-on-the-human.md) keeps reversible work moving under the authority you gave the agent. While a required decision waits for you, the agent can finish work that does not depend on it.

The meta principles guide recurring corrections and the material you hand to people or agents.

- [principle-encode-lessons-in-structure](../../skills/mmw-mode/references/principles/encode-lessons-in-structure.md) removes the way to make a recurring mistake or enforces the rule in code. [correct](../../skills/correct/SKILL.md) applies it to a whole repo, as shown in [Make it yours](./09-make-it-yours.md#fix-the-environment-with-correct).
- [principle-write-for-where-it-is-read](../../skills/mmw-mode/references/principles/write-for-where-it-is-read.md) classifies an output into its audience tier so human visual rules stay out of agent contracts and dual-audience specs keep full engineering depth.
- [principle-self-explanatory](../../skills/mmw-mode/references/principles/self-explanatory.md) makes every claim, reference, and distilled rule stand on its own without shared chat context or mental translation, eliminating exophoric references, unanchored anaphora, unexpanded shorthand, and abstract nominalizations.
- [principle-everything-at-hand](../../skills/mmw-mode/references/principles/everything-at-hand.md) puts labels beside their marks and keeps the views you are comparing together at the same scale.
- [principle-files-describe-the-present](../../skills/mmw-mode/references/principles/files-describe-the-present.md) keeps code and working docs about the current system, with change history in decision records, changelogs, and commits.

Don't memorize the list. Skim it now, then come back when you catch the agent doing something a name here would have prevented. That's how the vocabulary sticks.

Next: [Make it yours](./09-make-it-yours.md).
