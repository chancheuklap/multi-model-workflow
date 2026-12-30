# PR owner

In Codex Cloud, for projects with `.agents/checks.json`, follow [repo-checks](../repo-checks/SKILL.md#codex-cloud) for builds, checks, verification commands, commits and pushes.

Own the assigned branch through readiness. The coordinator owns issues, independent verification and merges.

## Start from the assignment

Confirm the ticket, assigned base and revision, branch and workspace. Fresh starts require the confirmed tip. Pickup preserves dirty or committed work.

Read the ticket and parent with the tracker's tools, or use the original request for a ticketless assignment. Follow applicable cross-issue decision and proof links in the originals.

Read the whole parent when selection is missing, stale, incomplete, unclear, or cheaper to obtain in full. A short standalone ticket can use the ticket and its cited originals. A native parent and an explicit Parent link must agree. If a required source cannot be established or read, reconcile with the coordinator before treating the criteria as settled. An author summary cannot narrow acceptance.

**Branch and commits.** Work in a dedicated git worktree off the assigned base (`trunk`, integration branch, or `project/<slug>`). Keep unrelated work out. Rebase into small, landable commits; never squash. Reuse the ticket’s existing open PR and confirm its head and assigned target.

The assigned stopping point governs every step below, including commits. For edit-only work, leave changes uncommitted. If delivery is limited to local work, a commit or a draft, stop at that boundary. For a local project without PRs, return the checked revision and evidence in place of a PR. Do not push or open a PR without authorization. On Hold or Stop, stop writes and relay the control to active descendants.

## Implement and verify

Read the ticket discussion and acceptance criteria. Raise unresolved changes in product behavior or scope. Apply [principle-baseline-is-the-contract](../principle/BASELINE-IS-THE-CONTRACT.md) to settled requirements. Apply [principle-start-from-what-exists](../principle/START-FROM-WHAT-EXISTS.md) to implementation choices the ticket leaves open and before adding a helper, module, script, tool, or skill. Surgical edits, re-ground against the source for upstream-derived files, and port shared-primitive improvements to all consumers.

Before changing behaviour, refactoring, or writing or changing tests, call the Skill tool with "write-tests".

Build, verify, and commit each small verifiable unit before starting dependent work ([principle-sequence-verifiable-units](../principle/SEQUENCE-VERIFIABLE-UNITS.md)).

When the ticket names a `verify-<app>/features/` file and an expected result, create the drive script, record its command under `Driving it with <harness>`, run it once, commit both, and hand the proof to the verifier. For each assigned verification gap, investigate how to cover the behavior or property and implement the agreed scope. For a standalone PR include required verification skill and glossary updates in this PR before independent verification.

Follow the repository's test selection and required checks. Where it has no test policy, follow this guidance.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Verify on the matching surface with `verify-<app>` ([verify-this](../verify-this/SKILL.md) only if none matches) per [principle-prove-it-works](../principle/PROVE-IT-WORKS.md).

## Diff cleanup

Skip this step for an assigned repair of an already reviewed scope. Handle any later cleanup directly.

Check the diff against the assigned base and remove AI-generated slop introduced in the branch. Keep behavior unchanged unless fixing a clear bug. Prefer minimal, focused edits over broad rewrites.

- Defensive checks or try/catch blocks that are abnormal for trusted code paths ([principle-boundary-discipline](../principle/BOUNDARY-DISCIPLINE.md), [principle-subtract-before-you-add](../principle/SUBTRACT-BEFORE-YOU-ADD.md))
- Casts to `any` used only to bypass type issues
- Deeply nested code that should be simplified with early returns ([principle-minimize-reader-load](../principle/MINIMIZE-READER-LOAD.md))
- Other patterns inconsistent with the file and surrounding codebase

For source changes, run [no-comments](../no-comments/SKILL.md) once before the first review. Include stale comments and suppressions in touched files. Reuse completed cleanup across fixes, resubmissions, rebases and summary PRs. The writer handles any later cleanup directly.

## Open the PR

Once done, commit your work to the current branch.

1. **Checks and verification.** Settle known fixes and wording together. Account for each acceptance criterion at the intended revision. Run `scripts/check --base <confirmed-target-tip> --json` on the clean committed head. If the repository has no `scripts/check`, use its native checks for the same head and target. Retain the check record and put the actual results in PR `## Evidence`. Keep local record paths private.
   - **Formal verification evidence.** A matching project `formal verification skill` is `formal-verify-<area>` or any differently named project skill covering the affected `covered code` or guarded state. For `covered code` or guarded state, supply evidence for every matching skill. Include any evidence already produced during implementation. Record the command, result, `bound` and `assumption` values, `broken variant` check, and [statechart](../statechart/SKILL.md) output for TLA+ models in PR `## Evidence`.
2. **Open the PR.** When the ticket or operator reserves readiness, open as a draft or keep the existing draft until authorized. Otherwise open ready or mark an existing draft ready when authorized. Report an unmet draft request on a reused PR. Confirm the saved status.
   - Push the assigned branch. Reuse the ticket's existing open PR if one exists. Otherwise open one against the assigned base. Use [pr](../pr/SKILL.md) for the body.
   - **Title:** `type(scope): subject`, naming the key symbol when one carries the change.
   - Default-branch PR: write `Closes #<issue>` (or `Closes owner/repo#<issue>`) for each completed ticket. When work remains on the branch ticket, write `Refs #<issue>` on its own line and say what remains.
   - When the PR link checker cannot establish the full issue set or cannot run, verify every intended issue against the assignment. For project PRs, use a plain issue reference in the body, such as `Refs #<issue>`, `Refs owner/repo#<issue>`, or a Markdown link to the issue. Release PRs (`dev`/`development` into `main`) also use plain references. The coordinator closes completed project tickets on delivery to the project branch. A completed project summary links the spec.
   - Apply [principle-prove-it-works](../principle/PROVE-IT-WORKS.md): on GitHub non-default-branch PRs and any retarget or body edit, read back `gh pr view <pr> --json baseRefName,headRefName,body` and fix any missing or wrong link while preserving the PR text.
   - Confirm the saved head, target, draft state and links from the receipt or forge. Edit outdated proof in a reused PR while preserving other text.
3. **Return the observed state.** For an assigned PR, send its URL and observed state to the coordinator when the save is confirmed. For an open-only request, stop there. When authorized to work through blockers, resolve conflicts, address review threads and diagnose failed checks within scope. Missing or failed required proof blocks readiness. After a blocker clears, the same writer supplies current readiness evidence. Send target movement to the coordinator for an impact decision before refreshing readiness. A reserved draft requires the applicable grant to advance.

   - **CI.** For a red CI job, reproduce its mapped check with `scripts/check --only <check id> --all` before fixing; flake earns one fresh build. If two fixes based on the same assumption fail the same check, apply [principle-attack-the-premise](../principle/ATTACK-THE-PREMISE.md) before another fix.
   - **Review threads.** Read every page of GitHub `reviewThreads` and reconcile by thread ID. Push fixes before replying so the reply cites the commit. Reply via `gh api --method POST "repos/<owner>/<repo>/pulls/<pr>/comments/<comment-id>/replies" --input <payload.json>`. Resolve handled threads through GitHub (GraphQL `resolveReviewThread` if using the CLI) when authorized, then read back `isResolved` on every affected thread. A reply alone is not resolution. Report any unresolved thread and its blocker.

**Return:** PR URL, head, target and checked target tip, draft state, readiness or blocker, Comment Sicko assignment and disposition when applicable, private check record and acceptance evidence.

## Repair only on assignment

Stop editing at readiness, keep the checkout available, and remain available for an authorized repair or rebase. Read reported findings against the original criteria. Fix all supported findings together. Recheck the corrected revision and update the same PR. Report any unresolved blocker instead of attesting. Return the resolution, original finding references and evidence for the exact corrected head directly to the coordinator. Never request another cleanup or acceptance pass. For a project repair, use the consolidated findings and one corrective PR to the project branch. Skip repeated cleanup on the reviewed scope. Only with explicit authorization, force-push your assigned branch with the lease pinned to your last confirmed remote head. On a different writer's remote push, stop and report. Never weaken a gate without independent proof and the coordinator's fresh countersign.
