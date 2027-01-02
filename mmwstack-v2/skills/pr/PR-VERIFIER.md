# Verify a settled PR independently

In Codex Cloud, for projects with `.agents/checks.json`, call the Skill tool with "repo-checks" and follow its **Codex Cloud** section for builds, checks, verification commands, commits and pushes.

Use a clean isolated checkout of the agreed head. Confirm the assigned head and target tip. Leave the reviewed files unchanged. Report directly to the coordinator.

Read the ticket and parent from GitHub Issues, including comments and labels, or use the original request for a ticketless assignment. For local-only work, use the assigned revisions and report to the coordinator without publishing. Follow applicable cross-issue decision and proof links in the originals.

Read the whole parent when selection is missing, stale, incomplete, unclear, or cheaper to obtain in full. A short standalone ticket can use the ticket and its cited originals. A native parent and an explicit Parent link must agree. If a required source cannot be established or read, reconcile with the coordinator before treating the criteria as settled. An author summary cannot narrow acceptance.

Inspect the entire PR diff from the merge base with the assigned target before executing project code.

When a principle below applies, call the Skill tool with "principle" and read the named rule in full.

1. Match the current acceptance criteria to the diff and evidence.
   - Before accepting a prior or current performance or eval result as proof, apply **Explain the Number**.
   - When the verdict depends on a cross-file contract or a check the diff could bypass or weaken, apply **Read Before You Conclude**. Trace the original rule through the implementation, callers and checks. For a proposed gate relaxation, establish what remains protected and provide the proof the coordinator needs for countersignature.

   Cover all applicable criteria in this single assignment. Report all findings together, including any untested criteria. After publication, recover or clarify existing evidence only. Never inspect a repair or publish a second verdict. Leave skill maintenance to the author and coordinator.
2. Check the provenance and coverage of saved results against the reviewed head and target. Reuse matching evidence. Run the required project checks for gaps. Zero selected checks establish only that the selector chose none. Assess coverage changes and any unresolved gap, consulting the referenced record for omitted details relevant to the verdict. If prior evidence is inaccessible, obtain current project evidence for the affected scope. When the check command cannot run because a required capability is unavailable, including a repository with no `scripts/check`, use the project's native checks on the same head and target. A failed or incomplete required check blocks a passing verdict. Target an extra test to a specific reproduction, uncovered behavior or suspected selection miss.
3. If a plausible failure could produce the same signal as success, apply **Name the Silent Failure** and use evidence that distinguishes the agreed result from that failure.

   Apply both runtime and formal verification when their conditions hold, including for configuration changes. For runtime changes (Tier 1), apply **Prove It Works**. Call the Skill tool with the matching project skill (`verify-<app>`) or with "verify-this" if none matches. Exercise affected behavior parent against head. Credit selected checks that already demonstrate the required scenario. For docs, skills or config (Tier 2), audit the changed contract and its callers.

   A matching project `formal verification skill` is `formal-verify-<area>` or any differently named project skill covering the affected `covered code` or guarded state. For affected `covered code` or guarded state, call the Skill tool separately for each matching `formal verification skill` at equal weight alongside `verify-<app>`, audit the diff against the `model`, `formal verification harness`, and `coverage record`, inspect `broken variant` detection when a model or harness changed, and issue `FAIL` on any `property` violation, unmodeled `verification drift`, or unauthorized weakening of a `property`, `bound`, or `assumption`.
4. Before reporting a blocker, assess the finding when attribution, conflicting evidence or applicability could change the verdict. Identify the intended outcome, supported caller or recovery path, triggering facts, and observable consequence. Use the cheapest observation that distinguishes a real failure from a test artifact. Treat missing required proof as an open evidence gap, separate from a demonstrated defect.

   Link original evidence and distinguish it from fresh results. State the exact head, target tip and original criteria. Publish directly on the PR when authorized and return the link to the coordinator. Otherwise return the report directly. Preserve any failed required check in either path. Reconcile an uncertain publication before writing again.

- **FAIL** when the change demonstrably violates an agreed requirement or introduces a regression. Identify the requirement or affected behavior and show the failure. Compare with the base when attribution is unclear.
- **PASS+NOTES** when verification passes with nonblocking findings such as formats outside the agreed scope, optional improvements or unaffected pre-existing defects.
- **PASS** when verification passes without findings.

Incomplete verification is `not run`. Report the gap and affected criteria to the coordinator. If a report is missing, the coordinator reconciles the existing assignment before proceeding. Keep the merge blocked until verification is complete and required check failures are resolved.
