---
name: principle
description: Engineering principles. Use when choosing an approach, designing data models, diagnosing failures, verifying changes, interpreting measurements, managing context, or writing self-contained instructions and reports.
---

# Principles Index

When a caller names a principle or a trigger below fires, read the matching reference in full.

## Core

- **First-Principles Thinking** [FIRST-PRINCIPLES-THINKING.md](FIRST-PRINCIPLES-THINKING.md). Unsettled approach, design, recommendation, stalled decision, or new requirement on an existing design. Skip for clear, bounded execution tasks.
- **The Baseline Is the Contract** [BASELINE-IS-THE-CONTRACT.md](BASELINE-IS-THE-CONTRACT.md). Implementing or documenting a settled spec, prototype, or operator decision.
- **Attack the Premise** [ATTACK-THE-PREMISE.md](ATTACK-THE-PREMISE.md). Two or more fixes based on the same assumption fail the same check, or patches and rules collide or stop improving quality.
- **Subtract Before You Add** [SUBTRACT-BEFORE-YOU-ADD.md](SUBTRACT-BEFORE-YOU-ADD.md). Sequencing an addition, refactor, rewrite, migration, or new guard.
- **Start From What Exists** [START-FROM-WHAT-EXISTS.md](START-FROM-WHAT-EXISTS.md). Before proposing an unsettled design or nontrivial implementation approach, including for a new subsystem. Before adding a helper, module, script, tool, or skill even within a settled approach.
- **Build the Lever** [BUILD-THE-LEVER.md](BUILD-THE-LEVER.md). Mechanical, repetitive, batch, or multi-round work where a script, codemod, or rerunnable check beats doing it by hand.

## Architecture

- **Model the Domain** [MODEL-THE-DOMAIN.md](MODEL-THE-DOMAIN.md). Designing new persistent state, cross-module data contracts, or replacing scattered conditionals and repeated shape assumptions (name the data shape first).
- **Separate Before Serializing Shared State** [SEPARATE-BEFORE-SERIALIZING-SHARED-STATE.md](SEPARATE-BEFORE-SERIALIZING-SHARED-STATE.md). Concurrent actors might write the same file, branch, key, or object (eliminate sharing before reaching for locks).

## Verification

- **Read Before You Conclude** [READ-BEFORE-YOU-CONCLUDE.md](READ-BEFORE-YOU-CONCLUDE.md). Making a claim about unfamiliar code, changing authorization, role transitions, or cross-file invariants, or answering from a partial read (label inferences).
- **Prove It Works** [PROVE-IT-WORKS.md](PROVE-IT-WORKS.md). Verifying a fix or finding against the real system, or checking asynchronous/unconfirmed external writes (read back saved state; proxies do not count).
- **Name the Silent Failure** [NAME-THE-SILENT-FAILURE.md](NAME-THE-SILENT-FAILURE.md). A plausible failure could pass an acceptance check or test, especially for money, crash recovery, installed-base contracts, security defaults or formal models.
- **Fix Root Causes** [FIX-ROOT-CAUSES.md](FIX-ROOT-CAUSES.md). Debugging a symptom or failing check (a guard is a fix only for a legitimate state; never relax a valid check to turn it green).
- **Sequence work into verifiable units** [SEQUENCE-VERIFIABLE-UNITS.md](SEQUENCE-VERIFIABLE-UNITS.md). Splitting multi-step work, ordering dependencies or commits, or verifying a batch.
- **Explain the Number** [EXPLAIN-THE-NUMBER.md](EXPLAIN-THE-NUMBER.md). Measuring, reporting, or acting on a benchmark, performance number, or eval result.

## Delegation

- **Guard the Context Window** [GUARD-THE-CONTEXT-WINDOW.md](GUARD-THE-CONTEXT-WINDOW.md). Large outputs, long files, repeated reads, or fan-out planning.

## Meta

- **Self-Explanatory** [SELF-EXPLANATORY.md](SELF-EXPLANATORY.md). Writing any reply, page, spec, ticket, PR, report, or distilled skill so every claim and reference stands on its own without shared context or mental translation.
- **Files Describe the Present** [FILES-DESCRIBE-THE-PRESENT.md](FILES-DESCRIBE-THE-PRESENT.md). Writing or updating durable documentation, specifications, code or rules where current behavior, agreed targets and historical decisions must be distinguished.

## Baseline engineering principles

- **Minimize Reader Load** [MINIMIZE-READER-LOAD.md](MINIMIZE-READER-LOAD.md). Reviewing layers that only forward calls or tracing hidden or mutable state.
- **Boundary Discipline** [BOUNDARY-DISCIPLINE.md](BOUNDARY-DISCIPLINE.md). Handling external data or errors, adding a validation check, or separating business rules from framework calls and external effects.
- **Test judgment** [TEST-JUDGMENT.md](TEST-JUDGMENT.md). Choosing or reviewing a test interface, expected value, mock, fixture, or change to an existing assertion.
- **Test Behavior, Not Implementation** [TEST-BEHAVIOR-NOT-IMPLEMENTATION.md](TEST-BEHAVIOR-NOT-IMPLEMENTATION.md). Writing or reviewing tests, especially when a refactor breaks a test without changing observable behavior.
