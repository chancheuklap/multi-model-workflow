# Deliver an authorized ticket

An operator gives the coordinator a code ticket and target branch. The PR owner delivers the agreed change, a fresh PR verifier checks it, and the coordinator lands it with the required approvals.

## Sub-features

- `owner-ready` returns the linked ready PR, clean pushed head, and selected checks.
- `independent-handoff` starts a separate PR verifier from the owner's readiness receipt.
- `authorized-land` lands the accepted head on the assigned target and observes the result.

## How to get to it (user POV)

- Ask the coordinator to run Autopilot-full for the ticket under the current grant.
- Follow the owner's emitted `start` and `submit` operations. The coordinator takes the returned `receive` operation and the verifier receives `inspect`.

## Driving it with the Autopilot CLI and native host

Preconditions: The operator grant identifies the ticket and target, the repository check entry is available, and the native host can admit the owner and a fresh verifier.

- **Build and submit.** Run the emitted `start`, implement the original task, and run its `submit` with the staged change. For applicable source files, observe the PR owner's Comment Sicko assignment and settled result through the [owner method](../../../../mmwstack/skills/mmw-mode/references/autopilot-owner.md). The ready receipt gives the pushed SHA and repository check evidence. Read the PR to confirm its link, target and head.
- **Dispatch independently.** The coordinator runs the receipt's `receive` with `--owner "$owner" --authorize` and launches the prepared PR verifier. Observe the native owner completion, sibling verifier start, and dispatched revision. The owner has finished the successful delivery handoff when the coordinator starts Verify.
- **Land the accepted delivery.** The coordinator runs the verifier's `land` with `--verifier "$verifier" --authorize` under the current grant. Observe the published original verdict, current required checks and any applicable signoff before landing. Read the target and commit from Git. The first parent is the prepared target and the second is the accepted head. Compare the actual merged change with the original task. Read the ticket Result and watch receipt back.
- **Drive the isolated route.** Run the Mac or Codex Cloud command under [Launch](../SKILL.md#launch). Observe that the owner starts at the assigned commit despite a stale prepared checkout, pickup preserves its unfinished edits, the concurrent owner has a separate branch and index, and the verifier reads the assigned head from a separate detached worktree. The driver continues through [recovery](recover-delivery.md) to the completed Result and scoped cleanup.

## Gotchas

- Use the actual host sender and grant. A fixture role name establishes only the CLI's receipt linkage.
- A moved target or a reserved PR goes through [Merge preparation](../../../../mmwstack/skills/mmw-mode/references/merge-preparation.md). Resume after the current evidence and approval are available.
