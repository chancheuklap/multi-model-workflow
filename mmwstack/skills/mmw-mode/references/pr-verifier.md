# Verify a settled PR independently

Use this method as the fresh read-only `PR verifier`. Run `node "<mmw-mode-dir>/scripts/autopilot.mjs" inspect <pr-url> --assignment <native-task>` with the assignment environment. It obtains the original criteria and an isolated checkout. Use the retained check-record pointer from the assignment when available. If the command is unavailable, read the [original requirements](original-requirements.md) directly and verify a clean isolated checkout at the agreed head. Keep verification artifacts outside delivery files.

1. Match the current acceptance criteria to the diff and evidence.
   - Before accepting a prior or current performance or eval result as proof, apply [principle-explain-the-number](principles/explain-the-number.md).
   - When the verdict depends on a cross-file contract or a check the diff could bypass or weaken, apply [principle-read-before-you-conclude](principles/read-before-you-conclude.md). Trace the original rule through the implementation, callers and checks. For a proposed gate relaxation, establish what remains protected and provide the proof the coordinator needs for countersignature.

   For a passing ancestor on this PR with the same base and criteria, inspect the changes since that SHA. Carry forward proof only where the behavior, dependencies, environment and checks still match. Recheck anything affected or uncertain. Start from the PR base when the prior evidence is missing or invalid.
2. [Replay the selection](../../repo-checks/references/checks.md#independent-review) against the check record. Run `scripts/check` if evidence is missing or stale. For an extra test, identify the reproduction, new behavior or suspected selection miss it covers.
3. If a plausible failure could produce the same signal as success, apply [principle-name-the-silent-failure](principles/name-the-silent-failure.md) and use evidence that distinguishes the agreed result from that failure.

   For runtime changes (Tier 1), apply [principle-prove-it-works](principles/prove-it-works.md). Exercise affected behavior parent against head with the project's `verify-<app>` ([verify-this](../../verify-this/SKILL.md) if none matches). Credit selected checks that already demonstrate the required scenario. Run every matching `formal-verify-*` for affected covered code or guarded state per the [verifier-side contract](formal-verify-contract.md#verifier-side-contract). For docs, skills or config (Tier 2), audit the changed contract and its callers.
4. Before reporting a blocker, [assess the finding](assess-findings.md). From your inspected checkout run `autopilot.mjs verdict <pr-url> --assignment <native-task> --head <inspected-sha> --outcome <verdict> --body-file <evidence>` with the same environment. Link original evidence and distinguish it from fresh results. Return the saved publication link and any condition the coordinator must resolve. With native tools publish directly on the PR under the same independent assignment identity and exact head. Reconcile an uncertain publication before writing again.

- **FAIL** when the change demonstrably violates an agreed requirement or introduces a regression. Identify the requirement or affected behavior and show the failure. Compare with the base when attribution is unclear.
- **PASS+NOTES** when verification passes with nonblocking findings such as formats outside the agreed scope, optional improvements or unaffected pre-existing defects.
- **PASS** when verification passes without findings.

Incomplete verification is `not run`. For a missing report use [verification limits](verification-limits.md) in Autopilot-full and the recovery steps in [host-dispatch](../../host-dispatch/SKILL.md#not-run) otherwise. Keep the merge blocked until verification is complete and required check failures are resolved.
