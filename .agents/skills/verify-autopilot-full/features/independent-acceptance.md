# Accept or repair a delivery independently

A fresh PR verifier checks the original agreement against the assigned revision and publishes directly on the PR. The same owner resolves the findings and sends the correction directly to Shipping.

## Sub-features

- `inspect-revision` opens the original requirements and a detached checkout.
- `publish-verdict` makes the independent verdict and evidence available to the coordinator.
- `bounded-repair` returns an accepted failure to its owner and takes the resolved delivery straight to merge preparation.

## How to get to it (user POV)

- Start from the coordinator's `receive` for a ready Autopilot-full ticket.
- For standalone Shipping, the coordinator follows the [Shipping verification step](../../../../mmwstack/skills/mmw-mode/playbooks/shipping.md#standalone-or-distinct-upkeep-pr). Use its fresh standalone command with the original agreed issue after confirming the scope has no prior launch. Reconcile uncertain history and reuse applicable published evidence.

## Driving it with the Autopilot CLI and native host

Preconditions: The PR head is settled, the original agreement is readable, and the host can start a fresh verifier with its own checkout.

- **Inspect the accepted scope.** Run the emitted `inspect`. Confirm the detached Git HEAD equals the assigned PR head and read the applicable original ticket and parent sections. Use the emitted diff command before deciding what can be safely run.
- **Publish the judgment.** Run the emitted `checks` for applicable repository evidence, then exercise any remaining criteria. Before checks, expect a passing publication to be refused. Require a completed check receipt before accepting PASS or PASS+NOTES. For an absent project check entry point, expect native verification guidance and no passing command. Preserve any actual failure. A removed gate or unproved criterion still holds delivery. Check portable proof against the same clean range when local records are unavailable. Run the emitted `publish` command with `--outcome "$outcome" --body-file "$evidence"`. Open the original PR comment and compare its authoring assignment, revision, verdict and evidence with the native verifier's completion. The coordinator sees the verifier's own publication without an author approval step. The isolated [delivery driver](../delivery.mjs) exercises this CLI route through a PASS.
- **Complete a repair.** For a failed criterion, the coordinator supplies the native verifier and original publication to `receive`. If the failure warrants an authorized repair, follow the [failure and repair route](../../../../mmwstack/skills/mmw-mode/playbooks/autopilot-full.md) and observe the owner’s resolution on the updated PR. Expect `finish-repair` before resolution, then `repair-ready` and a landing receipt marked `REPAIRED`. Retain the original FAIL and reject any second verifier launch.

## Gotchas

- The native completion connects the PR comment to the fresh assignment, even when both roles use the same GitHub account.
- Preserve failed or missing proof as failed or incomplete. Resolve changed original requirements before publishing.
