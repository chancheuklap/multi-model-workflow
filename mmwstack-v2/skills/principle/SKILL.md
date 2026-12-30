---
name: principle
description: Engineering principles. Use when choosing an approach, designing data models, diagnosing failures, verifying changes, interpreting measurements, managing context, or writing self-contained instructions and reports.
---

# Principles Index

Read the linked leaf reference in full when a trigger below fires.

## Core

- [principle-first-principles-thinking](FIRST-PRINCIPLES-THINKING.md). Unsettled approach, design, recommendation, stalled decision, or new requirement on an existing design. Skip for clear, bounded execution tasks.
- [principle-baseline-is-the-contract](BASELINE-IS-THE-CONTRACT.md). Implementing or documenting a settled spec, prototype, or operator decision.
- [principle-attack-the-premise](ATTACK-THE-PREMISE.md). Two or more fixes based on the same assumption fail the same check, or patches and rules collide or stop improving quality.
- [principle-subtract-before-you-add](SUBTRACT-BEFORE-YOU-ADD.md). Sequencing an addition, refactor, rewrite, migration, or new guard.
- [principle-start-from-what-exists](START-FROM-WHAT-EXISTS.md). Before proposing an unsettled design or nontrivial implementation approach, including for a new subsystem. Before adding a helper, module, script, tool, or skill even within a settled approach.
- [principle-build-the-lever](BUILD-THE-LEVER.md). Mechanical, repetitive, batch, or multi-round work where a script, codemod, or rerunnable check beats doing it by hand.

## Architecture

- [principle-model-the-domain](MODEL-THE-DOMAIN.md). Designing new persistent state, cross-module data contracts, or replacing scattered conditionals and repeated shape assumptions (name the data shape first).
- [principle-separate-before-serializing-shared-state](SEPARATE-BEFORE-SERIALIZING-SHARED-STATE.md). Concurrent actors might write the same file, branch, key, or object (eliminate sharing before reaching for locks).

## Verification

- [principle-read-before-you-conclude](READ-BEFORE-YOU-CONCLUDE.md). Making a claim about unfamiliar code, changing authorization, role transitions, or cross-file invariants, or answering from a partial read (label inferences).
- [principle-prove-it-works](PROVE-IT-WORKS.md). Verifying a fix or finding against the real system, or checking asynchronous/unconfirmed external writes (read back saved state; proxies do not count).
- [principle-name-the-silent-failure](NAME-THE-SILENT-FAILURE.md). A plausible failure could pass an acceptance check or test, especially for money, crash recovery, installed-base contracts, security defaults or formal models.
- [principle-fix-root-causes](FIX-ROOT-CAUSES.md). Debugging a symptom or failing check (a guard is a fix only for a legitimate state; never relax a valid check to turn it green).
- [principle-sequence-verifiable-units](SEQUENCE-VERIFIABLE-UNITS.md). Splitting multi-step work, ordering dependencies or commits, or verifying a batch.
- [principle-explain-the-number](EXPLAIN-THE-NUMBER.md). Measuring, reporting, or acting on a benchmark, performance number, or eval result.

## Delegation

- [principle-guard-the-context-window](GUARD-THE-CONTEXT-WINDOW.md). Large outputs, long files, repeated reads, or fan-out planning.

## Meta

- [principle-self-explanatory](SELF-EXPLANATORY.md). Writing any reply, page, spec, ticket, PR, report, or distilled skill so every claim and reference stands on its own without shared context or mental translation.
- [principle-files-describe-the-present](FILES-DESCRIBE-THE-PRESENT.md). Writing or updating durable documentation, specifications, code or rules where current behavior, agreed targets and historical decisions must be distinguished.

## Baseline engineering principles

- [principle-minimize-reader-load](MINIMIZE-READER-LOAD.md). Reviewing layers that only forward calls or tracing hidden or mutable state.
- [principle-boundary-discipline](BOUNDARY-DISCIPLINE.md). Handling external data or errors, adding a validation check, or separating business rules from framework calls and external effects.
- [principle-test-judgment](TEST-JUDGMENT.md). Choosing or reviewing a test interface, expected value, mock, fixture, or change to an existing assertion.
- [principle-test-behavior-not-implementation](TEST-BEHAVIOR-NOT-IMPLEMENTATION.md). Writing or reviewing tests, especially when a refactor breaks a test without changing observable behavior.
