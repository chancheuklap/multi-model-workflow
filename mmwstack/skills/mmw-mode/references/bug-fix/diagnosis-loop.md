# Diagnosis loop

How to build the reproduction for the Reproduce phase of [Bug fix](../../playbooks/bug-fix.md) when direct reproduction does not give a checkable failure or an intermittent symptom is too hard to reproduce for a before-and-after comparison. When exploring the codebase, read `GLOSSARY.md` (if it exists) and check ADRs in the area you're touching.

## Build a feedback loop

**This is the method.** Invest up front in a tight loop.

### Ways to construct one, in roughly this order

1. **Failing test** at whatever seam reaches the bug: unit, integration, e2e.
2. **Curl / HTTP script** against a running dev server.
3. **CLI invocation** with a fixture input, diffing stdout against a known-good snapshot.
4. **Headless browser script** (Playwright / Puppeteer) that drives the UI and asserts on DOM/console/network.
5. **Replay a captured trace.** Save a real network request / payload / event log to disk; replay it through the code path in isolation.
6. **Throwaway harness.** Spin up a minimal subset of the system (one service, mocked deps) that exercises the bug code path with a single function call.
7. **Property / fuzz loop.** If the bug is "sometimes wrong output", run random inputs and look for the failure mode.
8. **Bisection harness.** If the bug appeared between two known states (commit, dataset, version), automate "boot at state X, check, repeat" so you can `git bisect run` it.
9. **Differential loop.** Run the same input through old-version vs new-version (or two configs) and diff outputs.
10. **HITL bash script.** Last resort. If a human must click, prepare and check a working copy of [hitl-loop.template.sh](./hitl-loop.template.sh) to capture the output so the loop is still structured.

### Non-deterministic bugs

Raise the reproduction rate until it is debuggable: loop the trigger, parallelize, add stress, narrow timing windows, or inject sleeps. Check that the intervention still produces the reported symptom rather than a different one. Vary one suspected condition at a time. Record conditions, invocations and observations so the caller can run the same protocol after a fix.

Return the command, the observed symptom and its conditions to the calling Bug fix step.
