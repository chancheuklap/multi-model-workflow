---
name: verify-autopilot-full
description: "Verify this MMW checkout's Autopilot-full delivery through its coordinator, PR owner, and PR verifier commands. Use for changes to ticket admission, independent acceptance, landing, and recovery."
---

# Verify Autopilot-full

Use this skill from the MMW project checkout when acting as coordinator, PR owner, or PR verifier. Choose the [operator journey](features/README.md) affected by the change. Use applicable `scripts/check` receipts for existing coverage.

## Launch

Run from the revision under review with Node 24, Git, and the Home Repo's `worktree scratch` available. The local recipe launches fresh Git and forge fixtures, runs Doctor, then drives one complete delivery and recovery. Each Autopilot command starts a short-lived process from the checkout under review.

```sh
evidence_root="$HOME/.local/state/mmwstack/verification"
mkdir -p "$evidence_root"
proof="$(mktemp -d "$evidence_root/autopilot-full.XXXXXXXX")/delivery"
"$HOME/.agents/scripts/worktree" scratch sh -c '
  driver=.agents/skills/verify-autopilot-full/delivery.mjs
  "$driver" launch "$1" && "$driver" doctor && "$driver" drive
' verify-autopilot-full "$proof"
```

Launch prints the MMW revision and disposable fixture path. Only the local file transport is enabled for Git, and the fixture supplies `gh`. The driver seeds the assigned writer's repository and creates its linked worktree when the coordinator admits the ticket. Native workspace preparation belongs to the host route.

## Doctor

`delivery.mjs doctor` inside the launched scratch session checks the checkout revision, fixture target, open ticket, and Autopilot CLI availability without a delivery write. Compare the printed revision with the intended candidate. Drive starts only after Doctor exits successfully.

## Drive

`delivery.mjs drive` inside the same scratch session follows the actual commands emitted for the PR owner, coordinator, and PR verifier. [Recover interrupted delivery](features/recover-delivery.md) describes the complete fixture journey. Follow the matching feature file for other entry points and report every unexercised surface as such.

## Evidence

Keep `actions.jsonl` (commands, outputs, and exit codes), `owner-check.json`, `verifier-check.json`, and `delivery.json` under the printed proof path. Compare the independent publication, merged content and ordered Git parents, saved ticket Result, and watch disposition. A failed drive keeps the partial transcript. Mark the missing observation as a gap.

Git objects, check selection, and Autopilot operations run for real. The local forge simulates GitHub responses, merge creation, and workflows. The driver plays the roles using separate checkouts. Native task identity, isolation as enforced by the host, Comment Sicko, launch and wait, and real GitHub policy or workflows require their own observation. Use an existing authorized native run where available.

## Cleanup

The scratch wrapper removes the fixture repositories and checkouts when the command exits, including on failure. Confirm the `scratch` path recorded in `launch.json` is gone and the proof files still open. The driver starts no background service.

## Helpers

Run `delivery.mjs --help` for the fixture commands. Use `maintain-verification-skill` when a user entry point or its observable outcome changes.
