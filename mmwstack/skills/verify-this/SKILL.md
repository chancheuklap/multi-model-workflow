---
name: verify-this
description: "Verify a falsifiable claim about current behavior or a change using local evidence when no verify-<app> skill applies."
---

# Verify This

Verification is not a recap. It proves or disproves a specific claim with repeatable evidence per [principle-prove-it-works](../mmw-mode/references/principles/prove-it-works.md).

## When To Use

Use the project's `verify-<app>` when it covers the affected product surface. Use this fallback when no project skill covers the needed observation.

- The user asks "verify this", "prove it works", "did this fix it", or "show me the evidence".
- A bug fix needs a before/after repro.
- A UI, CLI, API, performance, or memory claim needs measurement.
- A test passes but the user-visible behavior still needs confirmation.

Do not use this for vague claims like "the code is cleaner". Use the agreed claim or acceptance criteria when they already supply a measurable claim. Otherwise, ask for a measurable claim first. Ask the assigning agent or, in a direct invocation, the user. Continue any checks whose criteria are settled.

## Workflow

1. Restate the claim in falsifiable form: condition and expected behavior, or metric and threshold for a measurable change.
2. Pick the smallest local surface that can disprove it. If a failed operation could look successful, use [principle-name-the-silent-failure](../mmw-mode/references/principles/name-the-silent-failure.md) to choose the observation that distinguishes the two. For a performance claim, apply [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md) before measuring.
3. For a current-state claim, capture the observation, compare it with the stated expectation and continue at step 6. For a change, capture a baseline from the old state: merge base, parent commit, failing branch, or current broken repro. For behavior changed by a PR, compare the PR head with its merge base.
4. Capture treatment from the changed state with the same command, data, warmup, and environment.
5. Compare raw artifacts: numbers, screenshots, terminal transcripts, HTTP responses, profiles, heap snapshots, or test output.
6. Tear down every ad-hoc server, background process, and disposable container spawned for the run (use `docker rm -f -v` for containers so anonymous volumes do not leak), leaving `/tmp/mmw/verify/<claim-slug>/` evidence intact.
7. Return exactly one verdict: `VERIFIED`, `NOT VERIFIED`, or `INCONCLUSIVE`. Return the claim verdict and evidence to the caller. A PR verifier uses `VERIFIED` to support the corresponding criterion, `NOT VERIFIED` as evidence of a failure, and `INCONCLUSIVE` to identify missing proof.

## Local Surfaces

- Code behavior: focused unit/integration tests or a minimal repro script.
- CLI/TUI behavior: [control-cli](references/control-cli.md), terminal transcript, or demo recording.
- UI behavior: [control-ui](references/control-ui.md), screenshots, accessibility snapshots, or browser traces.
- API behavior: local HTTP/RPC request and response diff.
- Performance: same-machine baseline/treatment timings or CPU profiles.
- Memory: heap snapshots before and after the suspected operation.

## Artifact Layout

Reuse native logs, receipts and captures where they preserve the necessary evidence. When safe to write artifacts, use a fresh directory per run unless the caller specified a location. Use the comparison directories only for changes:

```text
/tmp/mmw/verify/<claim-slug>/<run-id>/
├── claim.md
├── timeline.md
├── baseline/
├── treatment/
├── diff/
└── verdict.md
```

If artifacts may contain sensitive code, prompts, screenshots, HTTP bodies, or heap data, keep only the minimal inline evidence unless the user agrees to disk storage.

## Verdict Rules

- `VERIFIED`: the current state meets the stated expectation. For a change, baseline and treatment differ in the predicted direction, by the claimed threshold, with no obvious confound.
- `NOT VERIFIED`: a valid observation contradicts the stated expectation. For a change, the behavior is unchanged, moves the wrong way, or misses the threshold.
- `INCONCLUSIVE`: missing required evidence (including a baseline for changes), noisy signal, failed measurement, or an environment difference invalidates the comparison.

## Output

Use this shape. For current state, replace the comparison fields with `expected=<...>, observed=<...>`.

```text
VERIFIED | NOT VERIFIED | INCONCLUSIVE
Claim: <falsifiable claim>

Evidence:
<metric/artifact>: baseline=<...>, treatment=<...>, delta=<...>, threshold=<...>

Reasoning:
<one tight paragraph naming the evidence and any confounds>
```

Do not soften a negative result. A clear `NOT VERIFIED` is useful.
