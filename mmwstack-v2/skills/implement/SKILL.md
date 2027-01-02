---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from GitHub Issues. Read the comments, labels and native blockers across all pages and state the ticket title before starting. If the reference is ambiguous, ask.

For one standalone PR, you coordinate delivery. For an entire spec with multiple PRs, tell the user to run `/implement-spec`. Before each fresh dispatch, use the named role’s model and effort for the active harness in `~/.agents/mmwstack-models.md` (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Give each child the original sources. Tell each PR owner or verifier to call the Skill tool with "pr" for its assigned role. Resume the same author for a repair.

In Codex Cloud, for projects with `.agents/checks.json`, call the Skill tool with "repo-checks" and follow its **Codex Cloud** section for builds, checks, verification commands, commits and pushes.

Honor the operator's stopping point. For an edit-only, commit-only, draft-only or open-only request, stop at the requested boundary. A request for a breakdown does not authorize execution. Recheck authority and issue state before dispatch, receipt and merge. Before starting a linked execution ticket, require an open issue with `mmw:ticket` as its sole type, `ready-for-agent` as its sole queue, accepted results for all direct blockers and no competing claim. A human gate or `execution-paused` on the ticket or its spec blocks execution even with stale readiness. Relay a pause or stop to active descendants.

On an explicit pause, mark every affected open issue `execution-paused` and remove all queue labels in the same edit. Clear the pause only on authorized resume. On resume or handoff, set one queue per active execution ticket: `ready-for-agent` for agent work, `ready-for-human` for a human action or `needs-triage` for an operator decision. A problem takes only `needs-triage` while awaiting that decision. Keep specs, maps and decision tickets out of the queue. Create only missing workflow labels needed for the action. Preserve type and repository labels. Recheck authorization and prerequisites before resuming.

On pickup, reconcile the original assignment, current issue, worktree, PR, verifier report, repairs and actual merge before repeating any action. Resume the first unfinished step. A confirmed merge goes directly to post-merge work. A proven non-start spends no review. If an assignment may have started, recover its status before making another assignment. Reconcile an uncertain write before retrying. Preserve the original review and repair history across changed revisions or sessions.

## Implement one change

For a single small edit when context is already loaded, call the Skill tool with "pr" for the PR owner instructions and take the assignment yourself. Otherwise dispatch one fresh PR owner using the `PR owner` model. Supply the ticket or agreed scope, original requirements, any existing PR, worktree, branch and target. Use the repository's integration branch unless another target is assigned. Pass the operator's stopping point to the writer.

If you are the writer, resume coordination here after the author assignment. For standalone work have the writer complete necessary edits in the same PR before verification. A repair that changes coverage or terms includes its own updates. Credit current evidence.

- **Update verification skills.** For affected skills, call the Skill tool with "maintain-verification-skill" for runtime verification and separately with "maintain-formal-verification-skill" for formal verification, as applicable. For new uncovered surfaces or high-risk invariants, call the Skill tool with "create-verification-skill" or "create-formal-verification-skill" as appropriate, one call per skill. Match changed user operations and observable outcomes to `verify-*` coverage. Match promises, covered code and guarded state to every relevant formal check. Require evidence for the changed scope. Advance a formal sync commit only after confirming coverage on the settled integration revision.
- **Update the glossary.** For changed domain terms, call the Skill tool with "domain-modeling" to check the glossary. Record the delivered upkeep or why it is inapplicable. Reconcile new, changed or conflicting domain terms across the delivered scope and confirm consistent usage.

For local-only work, return the requested evidence and leave the work at the agreed stopping point. For a draft-only or open-only request, return the actual PR state and stop. For a delivery, continue when the PR is ready.

## Verify once

Dispatch one fresh, independent PR verifier using the `PR verifier` model. Give the verifier the original requirements, the PR URL, head, checked target tip, check record and evidence per acceptance criterion. Require the verifier's own report for those revisions. A shared account or an owner relay cannot prove authorship.

- **PASS or PASS+NOTES.** Keep nonblocking notes separate and proceed to merge preparation.
- **FAIL.** Preserve the original publication. Send all supported issues to the original writer once. Match the writer’s resolution and evidence for every finding to the unchanged criteria and corrected head. Record `REPAIRED` separately from the original FAIL. Never request another cleanup or acceptance pass.
- **Incomplete verification (`not run`), missing evidence, disputed failure with no supported repair, or unresolved blocker.** Hold the affected delivery and report the gap. Recover or clarify the original report. Never substitute a new head for a resolution.

If the head or target moves, check whether the evidence still applies. Have the writer resolve conflicts and refresh affected checks. Hold delivery if the evidence cannot support the current combination. Require independent proof and your explicit countersign before accepting a weaker gate. If you wrote the change yourself, handle the author's repair directly. Do not run project-wide `code-review` for a standalone PR unless requested.

## Deliver the approved PR

Fetch the target and check the PR head, base, draft, review and protection state, required checks and all review-thread pages. A reply alone leaves a review thread unresolved. An outstanding required check, change request, unresolved thread, or missing required approval holds landing. Distinguish pending from failing required checks. When no remote check applies, use the current applicable local check record or receipt confirming its evidence. A missing required check is missing proof. If new blockers appear after readiness, resume the original writer to address them and refresh the evidence. Do not repeat independent verification.

Run `scripts/check --base <integration-tip> --json` on the actual merge result of the PR head into the current integration tip in isolation. Check coverage and results. Save the PR, checked head, target tip, result tree and passing check record. If the repository has no `scripts/check`, use its native checks on the same combination. **Show the operator the checked PR and wait for explicit approval in chat for that candidate.** Record the approval beside the checked PR, head and target tip. If either revision moves, recheck the current combination and obtain approval of that checked candidate.

Only the coordinator merges. Re-read the PR and target tip immediately before requesting an immediate merge commit with the expected head SHA. Read back the actual PR target, head, merge SHA, and the commit's two parents in target-tip, head order. Never squash, rebase-merge, auto-merge, or bypass forge protection. The forge checks the head in the write but cannot atomically pin the target tip. If an external update changes the actual merge, report the real commit and hold dependent work until its landing evidence is reconciled. Compare the confirmed merge tree with the checked tree.

- **Result.** Even after automatic closure, record or repair the issue’s `Result` with the PR, merge commit, independent verdict link and any owner resolution or checked summary, and pending post-merge work. Close delivered issues still open. On every closure, including automatic closure, remove the three queue labels and `execution-paused` if present. Keep the type and repository labels. Link child results and close parents only after all required child outcomes and the parent goal are met.
- **Watch.** Follow the required checks and deployments on the confirmed merge commit. Reuse any active watch or saved outcome. Pending runs, confirmed absence after discovery, failure, success and unknown are distinct. An empty discovery window cannot satisfy a deployment known to be required. Merge approval does not authorize a separate deployment.
- **Cleanup.** Use the workspace’s targeted release when available. Confirm host release, absence of active users and locks, and the delivered revision before removing anything. Check ignored files and index flags for hidden edits. Keep local work, including ignored personal files. Disposable build output can go. When no targeted release is available, from outside the worktrees run `git worktree remove -- <path>` for each finished PR worktree still at the merged head, including detached verifier worktrees. Never force removal. Within the cleanup grant, if the local PR branch still points to the confirmed merged head and is no longer checked out, run `git branch -D -- <branch>`. Report any leftovers and why.
- **Finish.** Report confirmed run outcomes, including individual failures when other outcomes are pending or unknown. Diagnose failed runs using their failed logs. Save material outcome changes still missing from the existing Result or PR record and report each change when first reconciled. Replayed wakes with unchanged facts are silent. If publication of an earlier report is uncertain, preserve the saved outcome for pickup or a manual status request. Completion requires terminal outcomes for all required runs and an explicit disposition for deferred cleanup.
