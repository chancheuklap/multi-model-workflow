# Read original criteria and verify from the PR owner assignment

Superseded for Autopilot role ownership and source selection by [ADR 0026](0026-prepare-autopilot-actions.md). This record preserves the earlier decision.

[Execution ticket #2015](https://github.com/chancheuklap/multi-model-workflow/issues/2015) · [Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007)

The PR owner already has the settled revision and the check record. In Autopilot-full the owner dispatches the configured fresh read-only PR verifier and waits for its result. The verifier publishes independently to the PR. The coordinator reads that publication and its native assignment identity before landing. The coordinator retains issue updates and merge authority. Standalone Shipping dispatches through the coordinator using the same verifier method.

Both the owner and the verifier independently consult the current ticket, applicable parent sections, and other original sources. Section links and the recorded parent update in the ticket can reduce tool output when the agreed scope is complete. A changed or unclear selection requires the broader original. A short or unindexed issue can be read directly. No author summary defines acceptance. Project review sees the full agreed scope.

The owner reuses the current readiness facts rather than creating another preparation stage or report. Preserve check records and portable evidence per [ADR 0016](0016-verify-changes-against-existing-evidence.md), verify only within the opportunities in [ADR 0020](0020-autopilot-verification-opportunities.md), and admit nested work under [ADR 0021](0021-autopilot-frontier-and-admission.md).
