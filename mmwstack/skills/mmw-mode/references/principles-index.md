# Principles Index

Read the linked leaf reference in full when a trigger below fires.

**Core**

- [principle-first-principles-thinking](principles/first-principles-thinking.md). Open plan, design, recommendation, stalled decision, or new requirement on an existing design; skip for clear, bounded execution tasks.
- [principle-baseline-is-the-contract](principles/baseline-is-the-contract.md). Implementing or documenting a settled spec, prototype, or operator decision.
- [principle-attack-the-premise](principles/attack-the-premise.md). Two or more fixes fail the same gate, or patches and rules pile up without improving quality.
- [principle-subtract-before-you-add](principles/subtract-before-you-add.md). Sequencing an addition, refactor, rewrite, migration, or new guard.
- [principle-start-from-what-exists](principles/start-from-what-exists.md). Unsettled design, new subsystem, or nontrivial change with no settled approach, before proposing an architecture.
- [principle-build-the-lever](principles/build-the-lever.md). Any nontrivial work beyond a couple of obvious edits (the bar is triviality, not repetition).

**Architecture**

- [principle-model-the-domain](principles/model-the-domain.md). Writing new code or stateful logic, designing types, or seeing scattered conditionals or repeated shape assumptions (name the data shape first).
- [principle-separate-before-serializing-shared-state](principles/separate-before-serializing-shared-state.md). Concurrent actors might write the same file, branch, key, or object (eliminate sharing before reaching for locks).

**Verification**

- [principle-read-before-you-conclude](principles/read-before-you-conclude.md). About to change a file or make a claim about it (read the source and callers the claim depends on; label inferences).
- [principle-prove-it-works](principles/prove-it-works.md). Before acting on a finding, declaring work done, or trusting an unconfirmed external write.
- [principle-name-the-silent-failure](principles/name-the-silent-failure.md). Designing checks or tests for money, crash recovery, installed-base contracts, security defaults, or formal models.
- [principle-fix-root-causes](principles/fix-root-causes.md). Debugging a symptom or failing check (a guard is a fix only for a legitimate state; never relax a valid check to turn it green).
- [principle-sequence-verifiable-units](principles/sequence-verifiable-units.md). Multi-step work, ticket slicing, or commit ordering.
- [principle-explain-the-number](principles/explain-the-number.md). Measuring, reporting, or acting on a benchmark, performance number, or eval result.

**Delegation**

- [principle-guard-the-context-window](principles/guard-the-context-window.md). Large outputs, long files, repeated reads, or fan-out planning.
- [principle-fresh-eyes-beat-self-review](principles/fresh-eyes-beat-self-review.md). Review, verification, eval grading, or fix and retry rounds.
- [principle-never-block-on-the-human](principles/never-block-on-the-human.md). Tempted to ask before reversible work, or waiting on one step while independent work can proceed.

**Meta**

- [principle-encode-lessons-in-structure](principles/encode-lessons-in-structure.md). Writing the same instruction twice or seeing a recurring correction.
- [principle-write-for-where-it-is-read](principles/write-for-where-it-is-read.md). Writing any output for another reader.
- [principle-anchor-every-reference](principles/anchor-every-reference.md). Naming items across any audience tier.
- [principle-everything-at-hand](principles/everything-at-hand.md). Laying out a human-only page, visual, diagram, or the top Owner Decision Brief of a `spec`; skip for agent-only artifacts.
- [principle-files-describe-the-present](principles/files-describe-the-present.md). Writing or editing code or working docs.

Four baseline engineering leaves (`minimize-reader-load`, `boundary-discipline`, `make-operations-idempotent`, `test-behavior-not-implementation`) stay in `references/principles/` for direct skill links and operator steering; see the [full 26-principle guide](../../../docs/guide/08-principles.md).
