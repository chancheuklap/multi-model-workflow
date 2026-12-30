### Shipping

**You are the main chat. Deliver one standalone PR or a completed project to integration.** For a standalone PR start at Maintenance. For a project start at Project review. On pickup recover the existing assignment, publications, PRs and any merge before resuming the first unfinished action. Keep operator gates in force.

Use `node "<mmw-mode-dir>/scripts/autopilot.mjs"` for the operations below. Run returned commands in the assigned environment. Dispatch reservations through [host-dispatch](../../host-dispatch/SKILL.md), record actual native starts and wait for the result. Use [verification recovery](../references/verification-limits.md) for missing or disputed history. With native tools preserve the same roles, evidence and limits.

#### Project review

1. Freeze the project tip, current integration tip and merge base. Check the whole agreed scope against the delivered tickets. Run [code-review](../../code-review/SKILL.md) once over that range. Retain each applicable Standards, Spec and Tests report with its assignment. Record supported blockers, decisions, unrelated findings and missing evidence on the spec or linked checkpoint. Keep unrelated work separate. Hold actions that depend on missing proof.
2. If corrections are required, collect all supported blockers and original criteria in **one** [execution ticket](../../to-tickets/SKILL.md#open) with an HTTPS link to the consolidated review. Reserve one PR owner via `next <ticket-url> --base <project-branch> --authorize --review <link> --reviewed-revision <project-tip> --finding <reference>`, repeating the finding flag for each item. Launch that owner. The owner submits with `--resolves <link>`. Run the ready receipt’s `receive --owner <native-sender> --authorize`. Require `repair-ready` and the entire allocation resolved at the corrected head. Use the returned `land` under the project grant as **REPAIRED**, confirm delivery and continue here. This repair consumes no further review, Comment Sicko or Verify.

#### Maintenance

Check both items against the settled change. Credit current evidence. Record updates and any gaps, or why no update applies. For standalone work have the writer complete necessary edits in the same PR before verification. For distinct project upkeep reserve an owner with `next <ticket-url> --base <project-branch> --authorize`. Launch the owner, verify and land the upkeep PR once using the delivery steps below, then continue to Summary. A repair that changes coverage or terms includes its own updates.

1. **Update verification skills.** Match changed user operations and observable outcomes to `verify-*` coverage. For drift use [maintain-verification-skill](../../maintain-verification-skill/SKILL.md), for uncovered surfaces [create-verification-skill](../../create-verification-skill/SKILL.md). Match promises, covered code and guarded state to every relevant formal check. For drift use [maintain-formal-verification-skill](../../maintain-formal-verification-skill/SKILL.md), for a new high-risk invariant [create-formal-verification-skill](../../create-formal-verification-skill/SKILL.md). Require evidence for the changed scope. Advance a formal sync commit only after confirming coverage on the settled integration revision.
2. **Update the glossary.** Reconcile new, changed or conflicting domain terms across the delivered scope against their owning glossaries. Use [domain-modeling](../../domain-modeling/SKILL.md) for needed changes and confirm consistent usage.

#### Standalone or distinct upkeep PR

Use the existing independent result or resolution for the same scope when applicable. Otherwise confirm readiness. For an assigned ticket use its ready `receive` command with `--owner <native-sender> --authorize`. For a standalone issue run `receive <pr-url> --source <original-issue-url> --authorize`. Add `--confirmed-new` only after confirming no prior attempt. Supply `--check-record <path>` when accessible. Launch the returned verifier once. For other source types dispatch an independent [PR verifier](../references/pr-verifier.md) with the agreed originals, exact head, target tip and evidence.

Match the native sender to the direct publication, revision, original criteria, applicable runtime and formal proof and conditions. A shared forge account alone cannot establish identity.

- **PASS or PASS+NOTES.** Use the returned `land` with `--verifier <native-sender>` when available.
- **FAIL.** Preserve the original publication. Run any returned `receive` with `--verifier <native-sender> --authorize` and the native owner for assigned tickets. [Assess findings](../references/assess-findings.md) and send all supported issues to the original writer once. For an assigned ticket allocate with the owner’s `receive --repair` and require `repair-ready` on return. For a standalone PR save the writer’s direct resolution in the assignment or PR record before merging. Include the FAIL, unchanged criteria, exact corrected head and readiness. Land as **REPAIRED** without another Verify.
- **Missing evidence, disputed failure with no supported repair, or unresolved blocker.** Hold the affected delivery and report the gap. Never substitute a new head for a resolution.

Continue to Landing. Only a project uses Summary.

#### Summary

Have the designated writer merge any newer integration tip into the project branch, preserving published history. Resolve conflicts there. Open or recover the integration PR through [Opening a PR](opening-a-pr.md). In isolation prepare the actual merge result of this head into that integration tip. Run `scripts/check --base <integration-tip> --json` on the clean candidate commit. Check coverage and results. Save the PR, head, integration tip, tree ID and passing record. This check supplies the summary evidence.

Obtain explicit operator approval in chat for that checked candidate. If either revision changes, rebuild, check and obtain approval for the new candidate. Keep the original project review.

#### Landing and completion

1. **Confirm authority.** Standalone, summary and reserved merges need the operator’s go in chat. Respect the project grant for authorized repair and upkeep. On handoff set the next queue to `ready-for-human` for operator work, `needs-triage` for a decision or `ready-for-agent` for agent work. Recheck linked issues before each dispatch, receipt and merge. A human gate or `execution-paused` blocks execution even with stale readiness.
2. **Prepare the write.** Serialize merges per target. Check current head, target tip, draft, all review threads, approvals, protections and applicable checks. For a changed combination, relaxed gate or native merge use [merge preparation](../references/merge-preparation.md). Save the authorized tuple and evidence before writing.
3. **Merge once.** Use the selected `land` with `--authorize`. Otherwise use `node "<mmw-mode-dir>/scripts/land-pr.mjs" <owner/repo> <number> <target> <target-tip> <head>`, adding `--expected-tree <tree-id>` for summaries. With native tools request an immediate merge commit pinned to the expected head. Confirm target, head, actual merge SHA and ordered parents (target tip, head), plus the checked tree for a summary. The forge cannot pin the target atomically. On mismatch monitor the real merge and hold delivery.
4. **Finish outstanding work.** Credit confirmed receipts. For missing monitoring run `node "<mmw-mode-dir>/scripts/watch-merge.mjs" <owner/repo> <merge-sha>` with `--require-deployment <workflow>` when required. A required deployment needs actual success. For interrupted writes, uncertain watches or deferred cleanup [recover post-merge progress](../references/post-merge-progress.md). Record Result with applicable evidence, merge and remaining obligations. Close delivered tickets and clear queue and pause labels even after automatic closure. Retain type and repository labels. Complete the parent spec only after all required results settle.
5. **Release resources.** Release finished agents. Use the workspace’s scoped cleanup for clean, inactive writer and verifier worktrees and branches at confirmed revisions. Include the project branch after summary delivery. Preserve personal files, unpublished work and active resources.

**Reply:** Link the delivered PR, relevant verdict or project review, resolutions, maintenance outcomes, merge and required run results. Identify pending approval, missing evidence or retained resources.
