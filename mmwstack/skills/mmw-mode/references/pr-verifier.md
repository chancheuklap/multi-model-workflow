# Verify a settled PR independently

Use the clean detached worktree from the brief's `inspect` command. Confirm the assigned head and target tip. If `inspect` is unavailable, use the same method with the coordinator's agreed source and a clean isolated checkout of the agreed head.

Read the originals returned by Autopilot `inspect`. Follow applicable cross-issue decision and proof links in the originals. For a standalone lookup, run `node "<mmw-mode-dir>/scripts/select-spec.mjs" --requirements "<ticket-url>"` with GitHub CLI.

Read the whole parent when selection is missing, stale, incomplete, unclear, or cheaper to obtain in full. A short standalone ticket can use the ticket and its cited originals. A native parent and an explicit Parent link must agree. If a required source cannot be established or read, reconcile with the coordinator before treating the criteria as settled. An author summary cannot narrow acceptance.

On a host without the command or GitHub CLI, read the ticket and parent with native tools. Use narrower exact originals only when their currency and coverage are confirmed. Otherwise retrieve the current original in full.

Inspect the entire PR diff from the merge base with the assigned target before executing project code.

1. Match the current acceptance criteria to the diff and evidence.
   - Before accepting a prior or current performance or eval result as proof, apply [principle-explain-the-number](principles/explain-the-number.md).
   - When the verdict depends on a cross-file contract or a check the diff could bypass or weaken, apply [principle-read-before-you-conclude](principles/read-before-you-conclude.md). Trace the original rule through the implementation, callers and checks. For a proposed gate relaxation, establish what remains protected and provide the proof the coordinator needs for countersignature.

   Cover all applicable criteria in this single assignment. Report all findings together, including any untested criteria. After publication, recover or clarify existing evidence only. Never inspect a repair or publish a second verdict. Skill maintenance belongs to Shipping.
2. Run the returned `checks` command, supplying `--evidence <local-bundle>` when a portable bundle is available. Use the receipt's results and provenance. Zero selected checks establish only that the selector chose none. Assess coverage changes and any unresolved gap, consulting the referenced record for omitted details relevant to the verdict. If prior evidence is inaccessible, obtain current project evidence for the affected scope. When the check command cannot run because a required capability is unavailable, including a repository with no `scripts/check`, use the project's native checks on the same head and target. A failed or incomplete required check holds a passing verdict. Target an extra test to a specific reproduction, uncovered behavior or suspected selection miss.
3. If a plausible failure could produce the same signal as success, apply [principle-name-the-silent-failure](principles/name-the-silent-failure.md) and use evidence that distinguishes the agreed result from that failure.

   Apply both runtime and formal verification when their conditions hold, including for configuration changes. For runtime changes (Tier 1), apply [principle-prove-it-works](principles/prove-it-works.md). Exercise affected behavior parent against head with the project's `verify-<app>` ([verify-this](../../verify-this/SKILL.md) if none matches). Credit selected checks that already demonstrate the required scenario. For docs, skills or config (Tier 2), audit the changed contract and its callers.

   A matching project `formal verification skill` is `formal-verify-<area>` or any differently named project skill covering the affected `covered code` or guarded state. For affected `covered code` or guarded state, run every matching `formal verification skill` at equal weight alongside `verify-<app>`, audit the diff against the `model`, `formal verification harness`, and `coverage record`, inspect `broken variant` detection when a model or harness changed, and issue `FAIL` on any `property` violation, unmodeled `verification drift`, or unauthorized weakening of a `property`, `bound`, or `assumption`.
4. Before reporting a blocker, [assess the finding](assess-findings.md) when attribution, conflicting evidence or applicability could change the verdict. Run the returned `publish` command with `--outcome` and `--body-file`. Link original evidence and distinguish it from fresh results. State the exact head, target tip and original criteria. Return the publication receipt and any condition the coordinator must resolve. If the command is unavailable or the project uses the native-check fallback, publish directly on the PR under the same independent assignment identity and exact head. Return the publication and native assignment reference to the coordinator. Preserve any failed required check in either path. Reconcile an uncertain publication before writing again.

- **FAIL** when the change demonstrably violates an agreed requirement or introduces a regression. Identify the requirement or affected behavior and show the failure. Compare with the base when attribution is unclear.
- **PASS+NOTES** when verification passes with nonblocking findings such as formats outside the agreed scope, optional improvements or unaffected pre-existing defects.
- **PASS** when verification passes without findings.

Incomplete verification is `not run`. Report the gap and affected criteria to the coordinator. For a missing report the coordinator reconciles the existing assignment under the active delivery playbook. Keep the merge blocked until verification is complete and required check failures are resolved.
