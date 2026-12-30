---
name: no-comments
description: "Spawn Comment Sicko, fix accepted findings, and offer encodings for constraint comments."
---

# No comments

One Comment Sicko pass per original assignment. Record it before dispatch. Reuse the report on pickup, repair, rebase or resubmission. The writer handles later edits directly.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Steps

1. For an Autopilot ticket, use the owner’s `commentPass` command once and launch only its returned action. When using a manual path, reserve the pass in the assignment record. Use the `comment-sicko` role through [host-dispatch](../host-dispatch/SKILL.md). Give it the exact worktree, diff base and stopping point. When writable, let it delete eligible comments in scope. When read-only, ask for each proposed deletion's location and exact text. Wait for its report before editing the same files.
2. On `already-assigned`, pickup, or an incomplete handoff, check the native task and handoff records. Reuse a completed report or wait for the running task. A repair, linked PR or reservation alone establishes neither a start nor a result. Record a confirmed non-start only when the task can no longer start. Record partial findings or a missing report after a start as incomplete. Once the writer confirms no reviewer can still edit, the writer covers the missing scope directly and reports the gap in independent cleanup evidence. Keep edits to the same files on hold while writer status is unknown. A new head or a missing result does not authorize a second inspection.
3. A complete `Clean.` with no edits ends the review. Otherwise inspect the report and any edits. Reject application-code edits, scope escapes, deletions that meet a Comment Sicko keep-list exception, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Only restore a deletion or accept a keep when evidence establishes a keep-list exception. Consult the [Comment Sicko keep-list](../../agents/comment-sicko.md) when an exception is disputed. Reshape flags on our-code surprises stay actionable. Check reported lint and TypeScript suppressions against the rule they disable. Correctness or safety suppressions stay actionable `MUST KILL`s. Before accepting thin `IMPORTANT` or `do not remove` kills or keeps, trace their symbol or check its Git and PR history. Correct rejected edits and apply accepted read-only findings directly.
4. Implement the smallest root-cause fix in scope. Delete a dead path, drop a parameter, or use the real API when that resolves the finding. Use [architect](../architect/SKILL.md) for a design package only when an accepted in-scope fix requires a new public interface or changes which module owns state and the design is unsettled. When the root cause lies outside the authorized scope, apply any independently effective in-scope correction and report what remains open. If there is no such correction, report the finding unresolved. The [principle-fix-root-causes](../mmw-mode/references/principles/fix-root-causes.md) and [principle-first-principles-thinking](../mmw-mode/references/principles/first-principles-thinking.md) skills guide intent only. Neither authorizes widening the fence nor fixing instances outside it. Never bolt on symptom guards.
5. Process constraint comments, such as `do not remove`, `do not change wording`, or `talk to X before changing`, under the keep-list first. Keep any proven exception. For a meaningful constraint with no keep-list exception, offer the cheapest in-scope type, runtime, test, or CI lint. Wait for the caller's encoding decision in interactive work. In unattended work or an eval, use caller pre-approval. If approved, encode then delete. Without approval, delete the unprotected comment and report the constraint as unenforced. Describe required work outside scope without changing it.
6. The direct invoker owns the resulting changes and any commit. Report the cleanup disposition, deletions and restorations, accepted fixes, approved encodings, and remaining findings or unenforced constraints.
