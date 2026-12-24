# Diagnosis loop

How to build and minimize the reproduction for the Reproduce phase of [Bug fix](../../playbooks/bug-fix.md). When exploring the codebase, read `GLOSSARY.md` (if it exists) and check ADRs in the area you're touching.

## Build a feedback loop

**This is the method.** If you have a **tight** pass/fail signal that goes red on _this_ bug, bisection, hypothesis-testing, and instrumentation all consume it cleanly. Invest up front in a tight loop; if every viable way fails, escalate per **When you genuinely cannot build a loop** below.

### Ways to construct one, in roughly this order

1. **Failing test** at whatever seam reaches the bug: unit, integration, e2e.
2. **Curl / HTTP script** against a running dev server.
3. **CLI invocation** with a fixture input, diffing stdout against a known-good snapshot.
4. **Headless browser script** (Playwright / Puppeteer) that drives the UI and asserts on DOM/console/network.
5. **Replay a captured trace.** Save a real network request / payload / event log to disk; replay it through the code path in isolation.
6. **Throwaway harness.** Spin up a minimal subset of the system (one service, mocked deps) that exercises the bug code path with a single function call.
7. **Property / fuzz loop.** If the bug is "sometimes wrong output", run 1000 random inputs and look for the failure mode.
8. **Bisection harness.** If the bug appeared between two known states (commit, dataset, version), automate "boot at state X, check, repeat" so you can `git bisect run` it.
9. **Differential loop.** Run the same input through old-version vs new-version (or two configs) and diff outputs.
10. **HITL bash script.** Last resort. If a human must click, have them run a script based on [hitl-loop.template.sh](./hitl-loop.template.sh) and return the captured output so the loop is still structured.

### Non-deterministic bugs

Raise the reproduction rate until it is debuggable: loop the trigger 100x, parallelize, add stress, narrow timing windows, or inject sleeps. A 50%-flake bug is debuggable; 1% is not.

### When you genuinely cannot build a loop

Stop and say so explicitly. List what you tried, the redacted observations, what they rule out and what evidence is missing. Report what you need from the user: (a) access to the environment that reproduces it, (b) a redacted captured artifact (HAR file, log dump, core dump, screen recording with timestamps), or (c) permission to add temporary production instrumentation. Do not proceed to hypothesize without a loop.

## Completion criterion: a tight red loop

Reproduction is complete when you have **one command** you have already run (showing the redacted invocation and captured exact symptom) that is:

- **Red-capable on the exact symptom:** drives the actual bug code path and reproduces the user's reported failure mode (not an unrelated nearby error), going red on the bug and green once fixed.
- **Deterministic:** same verdict across runs by pinning time, seeding RNG, isolating filesystem, or freezing network (for flaky bugs, a pinned high reproduction rate).
- **Fast:** seconds, not minutes (cache setup, skip unrelated init, narrow scope).
- **Agent-runnable:** runs unattended, using the [HITL script](./hitl-loop.template.sh) only when human interaction is unavoidable.

Do not jump into hypothesis-building before this command exists.

## Minimize

Once it goes red, shrink the repro to the **smallest scenario that still goes red**. Cut inputs, callers, config, data, and steps **one at a time**, re-running the loop after each cut, and keep only what is load-bearing so removing any remaining piece makes it go green.

A minimal repro shrinks the Diagnosis hypothesis space and doubles as the clean regression test. Return the command, exact symptom, and minimal repro to [Bug fix](../../playbooks/bug-fix.md) before diagnosing or writing a fix.
