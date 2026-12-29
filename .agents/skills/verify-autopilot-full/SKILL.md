---
name: verify-autopilot-full
description: "Verify this MMW checkout's Autopilot-full delivery through its coordinator, PR owner, and PR verifier commands. Use for changes to ticket admission, independent acceptance, landing, and recovery."
---

# Verify Autopilot-full

Use this skill from the MMW project checkout when acting as coordinator, PR owner, or PR verifier. Choose the [operator journey](features/README.md) affected by the change. Use applicable `scripts/check` receipts for existing coverage.

## Launch

Run from the candidate revision with Node 24 and Git. Choose a new absolute proof directory outside the checkout and scratch. On Mac, use the paired Home Repo checkout that provides managed worktree operations.

```sh
node .agents/skills/verify-autopilot-full/delivery.mjs run local "$proof" "$paired_home"
```

In a native Codex Cloud task, use the same candidate revision. The driver prepares the candidate Cloud check launcher from its canonical templates and uses the fixture's task repository.

```sh
node .agents/skills/verify-autopilot-full/delivery.mjs run cloud "$proof"
```

Both runs launch a fresh Git and forge fixture, run Doctor, then drive one delivery and recovery. Git only permits local file transport. Role commands execute code from the candidate. The prepared project checkout predates the assigned base, and a second owner has a separate linked worktree.

## Doctor

The Doctor step checks the checkout revision, fixture target, open ticket, and Autopilot CLI availability without a delivery write. Compare the printed revision with the intended candidate. Drive starts only after Doctor exits successfully.

## Drive

Drive follows the actual commands emitted for the PR owner, coordinator, and PR verifier. [Recover interrupted delivery](features/recover-delivery.md) describes the complete fixture journey. Follow the matching feature file for other entry points and report every unexercised surface as such.

## Evidence

Keep `actions.jsonl` (commands, outputs, and exit codes), `owner-check.json`, `verifier-check.json`, and `delivery.json` under the printed proof path. Compare the independent publication, merged content and ordered Git parents, saved ticket Result, and watch disposition. A failed drive keeps the partial transcript. Mark the missing observation as a gap.

Git, the linked worktrees, selected checks, and Autopilot operations run for real. The fixture simulates the forge, workflow results, and role starts and releases. The CLI route does not invoke Comment Sicko. Observe native task identity, Comment Sicko, host-enforced permissions, waits and actual GitHub policy separately. Review `delivery.json` for per-worktree indexes and the observed Git object and Node compile caches. The fixture has no package dependency or shared background service.

## Cleanup

The fixture first removes the finished detached worktree and requests release of the finished writer worktree. A retained locked worktree tests scoped cleanup. On Mac, read the actual Home release result in `delivery.json`. The scratch wrapper removes the entire disposable fixture on exit. Confirm the `scratch` path in `launch.json` is gone and the proof files still open.

## Helpers

Run `delivery.mjs --help` for the fixture commands. Use `maintain-verification-skill` when a user entry point or its observable outcome changes.
