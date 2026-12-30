# Principles Index

Read the linked leaf reference in full when a trigger below fires.

**Core**

- [principle-first-principles-thinking](principles/first-principles-thinking.md). Unsettled approach, design, recommendation, stalled decision, or new requirement on an existing design. Skip for clear, bounded execution tasks.
- [principle-baseline-is-the-contract](principles/baseline-is-the-contract.md). Implementing or documenting a settled spec, prototype, or operator decision.
- [principle-attack-the-premise](principles/attack-the-premise.md). Two or more fixes based on the same assumption fail the same check, or patches and rules collide or stop improving quality.
- [principle-subtract-before-you-add](principles/subtract-before-you-add.md). Sequencing an addition, refactor, rewrite, migration, or new guard.
- [principle-start-from-what-exists](principles/start-from-what-exists.md). Before proposing an unsettled design or nontrivial implementation approach, including for a new subsystem. Before adding a helper, module, script, tool, or skill even within a settled approach.
- [principle-build-the-lever](principles/build-the-lever.md). Mechanical, repetitive, batch, or multi-round work where a script, codemod, or rerunnable check beats doing it by hand.

**Architecture**

- [principle-model-the-domain](principles/model-the-domain.md). Designing new persistent state, cross-module data contracts, or replacing scattered conditionals and repeated shape assumptions (name the data shape first).
- [principle-separate-before-serializing-shared-state](principles/separate-before-serializing-shared-state.md). Concurrent actors might write the same file, branch, key, or object (eliminate sharing before reaching for locks).

**Verification**

- [principle-read-before-you-conclude](principles/read-before-you-conclude.md). Making a claim about unfamiliar code, changing authorization, role transitions, or cross-file invariants, or answering from a partial read (label inferences).
- [principle-prove-it-works](principles/prove-it-works.md). Verifying a fix or finding against the real system, or checking asynchronous/unconfirmed external writes (read back saved state; proxies do not count).
- [principle-name-the-silent-failure](principles/name-the-silent-failure.md). A plausible failure could pass an acceptance check or test, especially for money, crash recovery, installed-base contracts, security defaults or formal models.
- [principle-fix-root-causes](principles/fix-root-causes.md). Debugging a symptom or failing check (a guard is a fix only for a legitimate state; never relax a valid check to turn it green).
- [principle-sequence-verifiable-units](principles/sequence-verifiable-units.md). Splitting multi-step work, ordering dependencies or commits, or verifying a batch.
- [principle-explain-the-number](principles/explain-the-number.md). Measuring, reporting, or acting on a benchmark, performance number, or eval result.

**Delegation**

- [principle-guard-the-context-window](principles/guard-the-context-window.md). Large outputs, long files, repeated reads, or fan-out planning.

**Meta**

- [principle-self-explanatory](principles/self-explanatory.md). Writing any reply, page, spec, ticket, PR, report, or distilled skill so every claim and reference stands on its own without shared context or mental translation.
- [principle-files-describe-the-present](principles/files-describe-the-present.md). Writing or updating durable documentation, specifications, code or rules where current behavior, agreed targets and historical decisions must be distinguished.

Additional baseline engineering leaves (`minimize-reader-load`, `boundary-discipline`, `test-behavior-not-implementation`) stay in `references/principles/` for direct skill links and operator steering; see the [full principles guide](../../../docs/guide/08-principles.md).
