# Share Git objects across Autopilot delivery worktrees

[Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007) · [Execution ticket #2057](https://github.com/chancheuklap/multi-model-workflow/issues/2057)

Use linked worktrees to give concurrent owners separate branches and indexes in the task repository. The verifier has a detached worktree at the assigned PR head. Home owns managed writer start, pickup and release on Mac. Cloud supplies the task repository and command-scoped checks. Comment Sicko edits only in the waiting owner's authorized scope.

Confirm the repository and remote refs, then obtain missing Git objects. Compare checks against an immutable target commit. Store private verifier state at Git's per-worktree path. Keep reusable caches outside worktrees and leave dependency preparation to the project. Release only the named worktree after its consumers finish and the host can confirm safe removal.
