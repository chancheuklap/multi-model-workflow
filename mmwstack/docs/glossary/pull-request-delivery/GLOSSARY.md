# Pull request delivery

The assignee receives a ticket describing the result to deliver. Its PR gives reviewers the code change and its proof. GitHub records where the change actually lands.

## Language

### The PR and its owner

**Pull request (PR)**:
The request to merge the code change for one [execution ticket](../planning-and-tickets/GLOSSARY.md). The **PR owner** links the ticket in `Why`. The main chat records the returned PR URL in the ticket's `Handoff` and writes `Result` (and closes the ticket if GitHub left it open) after merge, so an owner or verifier can find the same change from either record. A summary PR requests to merge the combined changes for a spec, which the writer links in `Why`.

**PR owner**:
The agent responsible for a code ticket’s PR, sole writer of its branch and PR body. The [PR owner method](../../../skills/mmw-mode/references/autopilot-owner.md) covers delivery from assignment through readiness handoff. The **root coordinator** dispatches the independent verifier and owns merges and issue updates.
_Avoid_: owner alone when the operator or the author of an individual finding could be meant.

**Forge**:
GitHub (`gh`), the code host used for PRs, checks, review threads, and merge state.

**Ready for review**:
An open, non-draft PR. Open it ready for review once the branch reaches `code-ready` unless the operator or ticket reserves readiness. In that case, keep it in draft until authorized.

**Door**:
Whether merging a PR can be walked back. A **two-way door** can be. A **one-way door**, such as a destructive action or a hard-to-reverse decision, cannot. The PR's `Blast Radius` section opens with it.

**Code-ready head**:
The exact commit an Autopilot **PR owner** reports after finishing the change, cleaning the diff and comments, syncing any matching `formal-verify-*` checks, checking the affected paths, and preparing the branch against its assigned base. The **root coordinator** records the PR URL in ticket `Handoff` as soon as it opens.

**Self-proof**:
An implementer's own evidence that a change works on the real artifact in single-agent playbooks. In Autopilot, the independent **PR verifier** applies the relevant `verify-<app>` skill and credits evidence from the **PR owner** that already proves the outcome.

**Merge-ready**:
The state reported when checks, review threads, conflicts, and **merge gates** clear. Under Autopilot, the **PR owner** returns the ready PR and leaves a clean worktree at the pushed head after clearing any blockers within Babysit's remit. The **root coordinator** dispatches the independent **PR verifier** once. A passing publication or an owner resolution for the current head and the applicable merge gates establish merge readiness.
_Avoid_: ready without a qualifier when it could mean ready for review or ready for merge.

**Landed**:
A PR GitHub reports as merged into its intended target (`gh pr view --json state,mergedAt,baseRefName,mergeCommit`), with the actual merge commit and ordered parents confirmed. For work on a **project branch**, that branch is trunk. A summary PR also requires the merged tree to match the candidate the operator approved.

### Queues, project branches, and landing

**Project branch**:
A branch collecting the PRs of one spec before they reach the repository's integration branch (`dev` or `main`). For multi-PR specs, the coordinator creates and pushes `project/<slug>` off the integration branch before spawning owners. That branch serves as trunk for the program. Child PRs open against and merge into it through [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md), leaving the integration branch untouched until [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) runs one read-only code review, handles repairs and upkeep, and opens the summary PR for the operator’s approval in chat.

**PR queue**:
The PRs covered by an Autopilot assignment. Autopilot-full schedules unblocked `ticket frontier` PRs in parallel off `trunk` (`project/<slug>` for a multi-PR spec, or the integration branch for standalone work) and merges each authorized, ready child PR promptly so downstream `Blocked by` tickets start from complete prerequisite code. A ticket that depends on deployment also needs confirmation that the required deployment succeeded. A standalone PR goes to [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) for the final merge.

**Merge prep**:
The **root coordinator**'s targeted check before verification or merging when a changed target, head, or gate raises a question about whether the patch evidence still applies on current `trunk`. Conflict-free PRs with unrelated target changes can reuse applicable evidence; caller, dependency, or lockfile changes are verified on the merge result (a lockfile changed on both sides needs no rebase when a frozen install passes with matching package resolution); conflicts, other overlap, changed check selection, or failed checks go back to the authorized writer under [Merge preparation](../../../skills/mmw-mode/references/merge-preparation.md).

**Verification across a clean rebase**:
[Merge preparation](../../../skills/mmw-mode/references/merge-preparation.md) permits reuse when the rebased tree exactly matches the old verified head merged into the new base, the criteria are unchanged, and current checks and affected evidence pass.

### Independent judgments on a PR

**PR verifier**:
An agent independent of the PR author who checks the agreed outcomes at a named head. The verifier checks the `scripts/check` record against the replayed selection and audits the diff against the acceptance criteria. The verifier uses the applicable app verification skill for changed runtime behavior and every matching formal verification skill for affected covered code or guarded state. The verifier publishes one consolidated verdict and stops. The [PR verifier method](../../../skills/mmw-mode/references/pr-verifier.md) defines evidence and direct publication for each tier.

**Independent verdict**:
An independent verifier's judgment on a particular PR patch. `PASS` or `PASS+NOTES` satisfies the independent verification gate while the evidence applies. `FAIL` blocks landing until the assigned writer resolves the findings. `not run` marks missing proof and leaves the gate blocked. A delivery recorded as `REPAIRED` retains the original failure or project review and the owner’s resolution at the corrected head. Autopilot-full and [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) check readiness and approval separately.

**PR verification**:
The independent judgment on a settled PR head, once per agreed scope. The verdict identifies the checked revision and the evidence for each outcome, including any evidence carried forward. Review of the complete project branch belongs to Shipping.

On [Session pickup](../../../skills/mmw-mode/playbooks/session-pickup.md), the coordinator reuses a published verdict that still applies or waits for the active verifier. One replacement launch is available when the host confirms that the original launch never started and cannot still start. An unresolved start or missing result holds the affected delivery.

**Clean verdict**:
In Autopilot, a passing **Independent verdict** with the **PR owner**'s receipts checked against the verifier's evidence by the **root coordinator**.

### Babysitting and review

**Babysit mode**:
The scope of a [Babysit](../../../skills/mmw-mode/playbooks/babysit.md) request. `drive` clears conflicts, review threads, and checks within the granted scope. `threads-only` addresses review comments. `check` reports instant PR status via `gh pr view` and `gh pr checks` with zero sleep or writes. Authorization to merge comes from the operator in chat and runs through Autopilot-full for child PRs or [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) for final delivery.

**Push wave**:
A batch of verified fixes published together so one round of checks covers them. Babysit gives conflicts priority over review threads and CI. A clean, conflict-free rebase onto `origin/<base>` is allowed only on standalone PR branches, never on shared branches.

**Unresolved review thread**:
A GitHub discussion that still awaits disposition. The comment is a claim to check against the code. A CI pass does not resolve the thread.

**Review-thread triage**:
The disposition of a human or automated review comment per [Babysit](../../../skills/mmw-mode/playbooks/babysit.md). [Assess the finding](../../../skills/mmw-mode/references/assess-findings.md) when conflicting evidence, uncertain cause, or a disputed supported scenario could change whether it needs a repair or an operator decision.

### Post-merge CI/CD watch

**Post-merge watch (`watch-merge.mjs`)**:
The background check for GitHub Actions runs triggered by a merge commit. Autopilot-full and [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) use [watch-merge.mjs](../../../skills/mmw-mode/scripts/watch-merge.mjs) for this check and resume the existing watch after interruption.

**CI failure classification**:
The explanation for a failed check during Babysit. A suspected flake or infrastructure failure permits one fresh build. The same failure again needs a diagnosis. A stale base calls for a rebase. A failure caused by the change calls for a fix to the patch.

### Worktree cleanup

**Worktree audit bucket**:
The cleanup audit's recommendation for remaining unmerged or orphaned worktrees after `scripts/worktree finish`. `hold-wip` identifies tracked changes, `hold-open-pr` an open or draft PR, `verify-recent-chat` recent transcript activity, `safe` a possible cleanup candidate, and `review` a worktree requiring investigation. A pinned or active chat and its in-use subagent worktrees take precedence over the recommendation.

**Worktree WIP**:
Tracked, uncommitted edits, reported as `wip:N`. Removing the worktree would lose them. `scratch:N` counts untracked files when there are no tracked edits. On a merged PR, the recorded PR state can confirm landing even when ancestry differs.

## Sources

PR ownership, reporting, and authorization rules come from [Opening a PR](../../../skills/mmw-mode/playbooks/opening-a-pr.md) and [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md).

Delivery, merge, and post-merge watch semantics come from [Babysit](../../../skills/mmw-mode/playbooks/babysit.md), [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md), [Shipping](../../../skills/mmw-mode/playbooks/shipping.md), and [watch-merge.mjs](../../../skills/mmw-mode/scripts/watch-merge.mjs). Cleanup recommendations follow the [worktree audit](../../../skills/mmw-mode/scripts/worktree-audit.sh) and [cleanup playbook](../../../skills/mmw-mode/playbooks/worktree-cleanup.md).
