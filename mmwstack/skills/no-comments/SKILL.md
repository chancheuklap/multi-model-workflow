---
name: no-comments
description: "Spawn Comment Sicko, fix accepted findings, and offer encodings for constraint comments."
---

# No comments

One Comment Sicko pass per original assignment. Record it before dispatch. Reuse the report on pickup, repair, rebase or resubmission. The writer handles later edits directly.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Steps

1. For an Autopilot ticket, use the owner’s `commentPass` command once and launch only its returned action. On `already-assigned`, recover existing work. With native tools, reserve the same single pass in the assignment record. Dispatch `comment-sicko` with the scope via [host-dispatch](../host-dispatch/SKILL.md) using the `comment-sicko` role (which maps to the `judgment and prose` model tier and injects `agents/comment-sicko.md`). Do not restate its rules. Pass the caller's exact worktree, diff base and stopping point. Wait for Comment Sicko before editing the same files. When it has write access, let it delete eligible comments directly in that scope. When `comment-sicko` runs read-only on the current host, ask it to report each proposed deletion with its location and exact text and use its final report.
2. A complete `Clean.` ends this step immediately. If inspection is incomplete, the writer finishes the missing work and records the gap. For findings, inspect the report and any edits it made. Reject application-code edits, scope escapes, exception-protected deletions, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Reshape flags on our-code surprises stay actionable. Do not restore those comments. A keep survives only with proof it is about something we cannot change. Check reported lint and TypeScript suppressions against the rule they disable. Correctness or safety suppressions stay actionable `MUST KILL`s. Restore deletions only with exact exceptions and scoped proof. Before accepting thin `IMPORTANT` or `do not remove` kills or keeps, trace their symbol or check its git and PR history. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it. Correct any rejected edits directly. Never resend the scope for another inspection. When `comment-sicko` ran read-only, apply the accepted deletions yourself.
3. Fix trivial accepted flags directly by deleting a dead path, dropping a parameter, or using the real API. If any fix needs a shape, run [architect](../architect/SKILL.md) once for the accepted set and surrounding code. Stop at the sketch. [architect](../architect/SKILL.md) shapes. Step 4 implements.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is out of scope, land the smallest in-scope fix and report the rest open. The [principle-fix-root-causes](../mmw-mode/references/principles/fix-root-causes.md) and [principle-first-principles-thinking](../mmw-mode/references/principles/first-principles-thinking.md) skills guide intent only. Neither authorizes widening the fence nor fixing instances outside it. Never bolt on symptom guards.
5. Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. Offer the cheapest in-scope type, runtime, test, or CI lint. Wait for interactive approval. Unattended and eval require caller pre-approval. If approved, encode then delete. Otherwise delete, report the constraint open, and sketch out-of-scope work.
6. The direct invoker owns the resulting changes and any commit. Report the deletion count, restored comments, [architect](../architect/SKILL.md) sketch, fixes, encoding offers, encodings, unenforced constraints, and other open work.
