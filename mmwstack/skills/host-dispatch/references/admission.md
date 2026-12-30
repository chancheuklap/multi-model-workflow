# Admit work when native facts need reconciliation

Use for manual Autopilot admission, uncertain capacity or recovery. Start with the eligible assignments already identified by the caller. Nested callers bring only the work they need for their current assignment. Running `node "<host-dispatch-dir>/scripts/plan-admission.mjs" < request.json` returns one next action. Use `--help` for the contract. Apply the same rules with native tools when the script is unavailable.

## Reconcile launch and writer ownership

A code assignment needs an eligible ticket, an assigned base and an exclusive branch and workspace. Prepare a fresh workspace from the current fetched base. On pickup, reuse the reconciled checkpoint or delivery PR. Verify the remote head and every relevant PR page, including any PR attached to the ticket. A failed fetch or partial query leaves the claim unresolved.

Before invoking the native tool, persist the returned launch key, repository, branch and workspace identity as pending in the existing assignment record. Serialize decisions for each ticket. Preserve the prepared route. Keep the native ID when launch starts. After a lost response, look up the launch by key and reconcile the branch, workspace and PR. Clear the pending launch only after confirming it never started. If native and workspace records disagree on branch, retain both claims until reconciled.

Keep the same assignment if the existing delegate can resume. Before replacement, confirm the writer and writing descendants stopped, then reconcile local and remote writes, the checkpoint and spent attempts. Keep the assignment's scope and environment. An authorized environment transfer also needs the destination, grant, exact checkpoint head and reconciled remote revision in the handoff. Verify access and prepare the exact checkpoint in the destination's dedicated workspace. Reconcile later branch movement before changing the handoff.

## Use observed capacity

Prioritize ready nested work and independent verification needed to finish active assignments. Preserve a route for each launched owner to get its required checks. Collect settled results and use eligible native close controls. A supported checkpoint handoff can free a slot if ownership, evidence and spent attempts are preserved.

Treat report collection, writer shutdown and slot release as distinct facts. Count known occupied slots and unresolved launches. With unknown capacity, try one eligible launch after confirming there is no outstanding assignment and that the host can accept or reject an attempt. Feed a capacity refusal back as zero free slots and retry on a fresh native completion or capacity event. Wait when a relevant completion event can arrive. Otherwise name the blocking assignments and continue eligible independent work.

Act on the planner's result, then reconcile what actually happened. Recheck a newly prepared workspace before launch. Record a close or handoff as pending until the host confirms release. Keep the reported blocker key so an unchanged condition does not produce repeated alerts.
