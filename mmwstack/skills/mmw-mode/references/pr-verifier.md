# Verify a settled PR independently

Use the clean detached worktree from the brief's `inspect` command. Apply [original requirements](original-requirements.md) to the supplied criteria, including applicable linked originals, and inspect the diff before executing project code. If `inspect` is unavailable, use the same method with the coordinator's agreed source and a clean isolated checkout of the agreed head.

1. Match the current acceptance criteria to the diff and evidence.
   - Before accepting a prior or current performance or eval result as proof, apply [principle-explain-the-number](principles/explain-the-number.md).
   - When the verdict depends on a cross-file contract or a check the diff could bypass or weaken, apply [principle-read-before-you-conclude](principles/read-before-you-conclude.md). Trace the original rule through the implementation, callers and checks. For a proposed gate relaxation, establish what remains protected and provide the proof the coordinator needs for countersignature.

   For a passing ancestor on this PR with the same base and criteria, inspect the changes since that SHA. Carry forward proof only where the behavior, dependencies, environment and checks still match. Recheck anything affected or uncertain. Start from the PR base when the prior evidence is missing or invalid.
2. Run the returned `checks` command after diff inspection. Use the receipt's results and provenance. Assess coverage changes and any unresolved gap, consulting the referenced record for omitted details relevant to the verdict. If check evidence is available only as a portable file or the command cannot settle the evidence, use [independent review](../../repo-checks/references/checks.md#independent-review). Target an extra test to a specific reproduction, uncovered behavior or suspected selection miss.
3. If a plausible failure could produce the same signal as success, apply [principle-name-the-silent-failure](principles/name-the-silent-failure.md) and use evidence that distinguishes the agreed result from that failure.

   For runtime changes (Tier 1), apply [principle-prove-it-works](principles/prove-it-works.md). Exercise affected behavior parent against head with the project's `verify-<app>` ([verify-this](../../verify-this/SKILL.md) if none matches). Credit selected checks that already demonstrate the required scenario. Run every matching `formal-verify-*` for affected covered code or guarded state per the [verifier-side contract](formal-verify-contract.md#verifier-side-contract). For docs, skills or config (Tier 2), audit the changed contract and its callers.
4. Before reporting a blocker, [assess the finding](assess-findings.md). Run the returned `publish` command with `--outcome` and `--body-file`. Link original evidence and distinguish it from fresh results. Return the publication receipt and any condition the coordinator must resolve. If using native tools, publish directly on the PR under the same independent assignment identity and exact head. Reconcile an uncertain publication before writing again.

- **FAIL** when the change demonstrably violates an agreed requirement or introduces a regression. Identify the requirement or affected behavior and show the failure. Compare with the base when attribution is unclear.
- **PASS+NOTES** when verification passes with nonblocking findings such as formats outside the agreed scope, optional improvements or unaffected pre-existing defects.
- **PASS** when verification passes without findings.

Incomplete verification is `not run`. For a missing report use [verification limits](verification-limits.md) in Autopilot-full and the recovery steps in [host-dispatch](../../host-dispatch/SKILL.md#not-run) otherwise. Keep the merge blocked until verification is complete and required check failures are resolved.
