# Prepare Autopilot actions from existing records

The preparation interface is superseded by [ADR 0027](0027-run-autopilot-delivery-operations-directly.md).

[Execution ticket #2047](https://github.com/chancheuklap/multi-model-workflow/issues/2047) · [Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007)

[ADR 0022](0022-autopilot-owner-led-verification.md) gave verification dispatch to the PR owner. Its delivery path added setup and reporting turns to the owner's accumulated context. The original trial also provided incompatible stopping instructions, so the result did not isolate dispatch ownership.

The root coordinator dispatches the PR owner and verifier as separate assignments. The owner delivers the ready PR and check receipts and returns. The verifier reads the original requirements independently and publishes directly to the PR. Standalone Shipping retains its direct coordinator route. On source changes, the owner invokes Comment Sicko for the complete affected files. A complete clean inspection returns immediately.

[Prepare the next Autopilot action](https://github.com/chancheuklap/multi-model-workflow/blob/e96e978ad85e852a4c3f004ba74a4b0be4befefa/mmwstack/skills/mmw-mode/references/autopilot-actions.md) combines frontier, admission, verification opportunities, configured role preparation and the confirmed landing receipt. It returns a compact next action. The caller still owns native operations, authorization and interpretation of evidence. Keep pending and completed operations in their existing records. Reconcile uncertain outcomes before repeating a write. Scripts do not launch delegates, alter issues or merge PRs on the coordinator’s behalf.

Both roles read the ticket and its original parent. An approved section selection uses a fingerprint of substantive parent content, so edits to Handoff or Result preserve the selection. A changed shared requirement invalidates it. Missing, ambiguous or stale selections fall back to the whole original.

Existing gates still authorize all merges, checks, repairs and post-merge work. In particular [ADR 0020](0020-autopilot-verification-opportunities.md) controls spent opportunities, [ADR 0023](0023-quiet-delegation-and-safe-pickup.md) controls recovery, and [ADR 0024](0024-prepare-exact-landing-and-reconcile-the-merge.md) controls exact-head landing.
