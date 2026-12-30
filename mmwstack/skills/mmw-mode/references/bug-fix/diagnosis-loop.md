# Diagnosis loop

Use these methods when direct reproduction does not give a checkable signal or an intermittent symptom is too hard to reproduce for a before-and-after comparison. When exploring the codebase, read `GLOSSARY.md` (if it exists) and check ADRs in the area you're touching.

## Ways to construct a signal

Prefer the cheapest method that exercises the actual failing path:

1. **Failing test** at whatever seam reaches the bug: unit, integration, e2e.
2. **Curl / HTTP script** against a running dev server.
3. **CLI invocation** with a fixture input, diffing stdout against a known-good snapshot.
4. **Headless browser script** (Playwright / Puppeteer) that drives the UI and asserts on DOM/console/network.
5. **Replay a captured trace.** Save a sanitized request, payload, or event log and replay it through the code path in isolation.
6. **Throwaway harness.** Spin up a minimal subset of the system (one service, mocked deps) that exercises the bug code path with a single function call.
7. **Property / fuzz loop.** Generate inputs and keep any failing input or seed for replay.
8. **Bisection harness.** If the bug appeared between two known states (commit, dataset, version), automate "boot at state X, check, repeat" so you can `git bisect run` it.
9. **Differential loop.** Run the same input through old-version vs new-version (or two configs) and diff outputs.
10. **Human-in-the-loop Bash script.** When an action still needs a person, prepare and check a working copy of [hitl-loop.template.sh](hitl-loop.template.sh). Capture only safe observations.

## Intermittent failures

Pin controls such as time, the random seed, filesystem and network where they help isolate the trigger. Repeat or stress the trigger, narrow the timing window, or inject a delay to expose an ordering fault. Check that the intervention still produces the reported symptom rather than a different one. Vary one suspected condition at a time. Record conditions, invocations and observations so the caller can run the same protocol after a fix.

Return the command, the observed symptom and its conditions to the calling Bug fix step.
