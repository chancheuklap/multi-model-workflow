# Pull request delivery

The assignee receives a ticket describing the result to deliver. Its PR gives reviewers the code change and its proof. GitHub records where the change actually lands.

## Language

### The PR and its owner

**Pull request (PR)**:
The request to merge the code change for an [execution ticket](../planning-and-tickets/GLOSSARY.md) or the combined changes for a spec. The writer links the ticket or spec in `Why`. For a code ticket, the main chat records the PR URL in `Handoff`, then records the confirmed delivery in `Result` and closes the ticket if GitHub left it open.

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
The exact commit an Autopilot **PR owner** reports after finishing the change, cleaning the diff and comments, checking the affected paths, and preparing the branch against its assigned base. The **root coordinator** records the opened PR in ticket `Handoff`.

**Self-proof**:
An implementer's own evidence that a change works on the real artifact. The independent **PR verifier** applies the relevant verification skills and uses the implementer's evidence where it already proves the outcome.

**Merge-ready**:
The state where checks, review threads, and conflicts are clear and the delivery has applicable evidence for the proposed merge. **Babysit** handles status and authorized readiness work. The coordinator confirms applicable verification and merge authority in Autopilot-full or Shipping.
_Avoid_: ready without a qualifier when it could mean ready for review or ready for merge.

**Landed**:
A PR confirmed merged into its intended target, with the actual merge commit and parents checked against the prepared target and approved PR head. A summary PR also requires the merged tree to match the candidate the operator approved.

### Queues, project branches, and landing

**Project branch**:
A branch collecting the PRs of one spec before they reach the repository's integration branch. For multi-PR specs, the coordinator creates and pushes `project/<slug>` from the integration branch before spawning owners. [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md) delivers the child PRs to that branch. [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) reviews the completed project once, handles repair and upkeep, and prepares the summary PR for operator approval.

**PR queue**:
The PRs covered by an Autopilot assignment. [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md) schedules unblocked child tickets in parallel, merges authorized child PRs into the project branch, records and closes delivered tickets, and handles their post-merge follow-up. A dependent ticket starts when its prerequisite is confirmed, including a successful deployment when its dependency requires one.

**Merge prep**:
The coordinator's check that the evidence still applies to the PR and its current target. Consult [Merge preparation](../../../skills/mmw-mode/references/merge-preparation.md) when a changed target, weaker gate, or affected dependency needs judgment about the evidence before verification or landing.

**Verification across a clean rebase**:
[Merge preparation](../../../skills/mmw-mode/references/merge-preparation.md) permits reuse when the rebased tree exactly matches the old verified head merged into the new base, the criteria are unchanged, and current checks and affected evidence pass.

### Independent judgments on a PR

**PR verifier**:
An agent independent of the PR author who checks the agreed outcomes at a named head. The verifier audits the diff and checks applicable recorded evidence, uses app verification for changed runtime behavior, and invokes every matching formal verification skill for affected covered code or guarded state. The [PR verifier method](../../../skills/mmw-mode/references/pr-verifier.md) defines the evidence and direct publication of one consolidated verdict.

**Independent verdict**:
A **PR verifier**'s judgment on a particular PR patch. `PASS` or `PASS+NOTES` satisfies the independent verification gate when the evidence still applies. `FAIL` blocks delivery until the assigned writer resolves the findings. `not run` marks missing proof and leaves the gate blocked. `REPAIRED` records the assigned writer's resolution at the corrected head alongside the original independent failure or project review.

**PR verification**:
One independent check per agreed scope of a settled PR head. The verdict identifies the checked revision and the evidence for each outcome, including evidence carried forward. The coordinator reconciles the verifier's direct publication with the assigned verifier and the settled PR. Shipping uses the project review and evidence for the checked merge result on a summary PR.

On [Session pickup](../../../skills/mmw-mode/playbooks/session-pickup.md), the coordinator reuses a published verdict that still applies or waits for the active verifier. One replacement launch is available when the host confirms that the original launch never started and cannot still start. An unresolved start or missing result holds the affected delivery.

### Babysitting and review

**Babysit mode**:
The scope of a [Babysit](../../../skills/mmw-mode/playbooks/babysit.md) request. `drive` works through conflicts, review threads, and checks. `threads-only` addresses review threads. `check` reports current PR status without waiting or writing.

**Push wave**:
A batch of verified fixes published together so one round of checks covers them. Babysit gives conflicts priority over review threads and CI. A clean, conflict-free rebase onto `origin/<base>` is allowed only on standalone PR branches, never on shared branches.

**Unresolved review thread**:
A GitHub discussion that still awaits disposition. The comment is a claim to check against the code. A CI pass does not resolve the thread.

**Review-thread triage**:
The disposition of a human or automated review comment under [Babysit](../../../skills/mmw-mode/playbooks/babysit.md). [Assess the finding](../../../skills/mmw-mode/references/assess-findings.md) when conflicting evidence, uncertain cause, or a disputed supported scenario could change that disposition.

### Post-merge CI/CD watch

**Post-merge watch (`watch-merge.mjs`)**:
The background check for GitHub Actions runs triggered by a confirmed merge commit. The playbook responsible for the merge uses [watch-merge.mjs](../../../skills/mmw-mode/scripts/watch-merge.mjs) to observe those runs and resumes the existing watch after interruption.

**CI failure classification**:
The explanation for a failed check during Babysit. A suspected flake or infrastructure failure permits one fresh build. The same failure again needs a diagnosis. A stale base calls for a rebase. A failure caused by the change calls for a fix to the patch.

### Worktree cleanup

**Worktree audit bucket**:
The cleanup audit's recommendation for remaining unmerged or orphaned worktrees after `scripts/worktree finish`. `hold-wip` identifies tracked changes, `hold-open-pr` an open or draft PR, `verify-recent-chat` recent transcript activity, `safe` a possible cleanup candidate, and `review` a worktree requiring investigation. A pinned or active chat and its in-use subagent worktrees take precedence over the recommendation.

**Worktree WIP**:
Tracked, uncommitted edits, reported as `wip:N`. Removing the worktree would lose them. `scratch:N` counts untracked files when there are no tracked edits. On a merged PR, the recorded PR state can confirm landing even when ancestry differs.

## Sources

PR ownership, reporting, and authorization rules come from [Opening a PR](../../../skills/mmw-mode/playbooks/opening-a-pr.md) and [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md).

PR status and blocker handling come from [Babysit](../../../skills/mmw-mode/playbooks/babysit.md). [Autopilot-full](../../../skills/mmw-mode/playbooks/autopilot-full.md) handles child merges and [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) handles final delivery. Both rely on [watch-merge.mjs](../../../skills/mmw-mode/scripts/watch-merge.mjs) for GitHub Actions after a merge. Cleanup recommendations follow the [worktree audit](../../../skills/mmw-mode/scripts/worktree-audit.sh) and [cleanup playbook](../../../skills/mmw-mode/playbooks/worktree-cleanup.md).
