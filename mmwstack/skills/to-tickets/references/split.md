# Split a spec or plan

Break a spec or plan into **execution tickets**, each delivering one independently verifiable outcome with its direct blockers.

## From a checked plan

Read the checked plan, its parent spec (or agreed scope), and existing tickets.

1. Account for outcomes already demonstrated by evidence, reuse matching tickets, and split remaining work into independently assignable tickets via the [vertical-slice rules](#vertical-slices). A phase may yield multiple tickets or multiple steps may combine into one; give a shared prerequisite its own ticket when it produces a verifiable result for downstream tickets. For a human action, name what the person must do and how to confirm the result.
2. Populate each ticket's `Plan`, `Agreed work` (from **Build**), and `Acceptance criteria` (pairing **You see** with **Verify**, carrying forward approved prototypes, **Review gate**, and any unchanged expected-result sentence).
3. Map **Depends on** across tickets. Keep intra-ticket prerequisites internal and add a direct blocker only when one ticket needs another's result before starting.

Confirm every remaining plan change belongs to one ticket with verifiable proof. If existing evidence proves every outcome, return it; otherwise continue at [Draft the tickets](#draft-the-tickets).

## From a spec

Work from the agreed spec and the discussion behind it. If the user passes a reference (a spec path, an issue number or URL) as an argument, fetch it and read its full body and comments. If a plan was requested or cross-phase approach, dependencies, or checks remain unsettled, run [Multi-phase plan](../../mmw-mode/playbooks/multi-phase-plan.md) first and resume at [From a checked plan](#from-a-checked-plan) (or draft directly if the playbook skips the plan).

If you have not already explored the codebase, trace the affected area directly or via [research](../../research/SKILL.md). Use [principle-anchor-every-reference](../../mmw-mode/references/principles/anchor-every-reference.md) for ticket titles and descriptions, and respect ADRs in the area you're touching.

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

Break work into **vertical slices** per [principle-sequence-verifiable-units](../../mmw-mode/references/principles/sequence-verifiable-units.md), reusing matching tickets.

### Vertical slices

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Apply [principle-separate-before-serializing-shared-state](../../mmw-mode/references/principles/separate-before-serializing-shared-state.md) before settling direct blockers or sequencing edits to a shared symbol. For a coordinated internal migration where all callers move together, use [Refactoring](../../mmw-mode/playbooks/refactoring.md); when old and new forms must coexist, use expand-contract below.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory), each batch its own ticket blocked by the expand, keeping CI green batch to batch because the old form still exists. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migrate batch. When even the batches can't stay green alone, keep the sequence but let them share an integration branch that all block a final integrate-and-verify ticket; green is promised only there.

## Draft the tickets

Draft each outcome per [Draft an execution ticket](../SKILL.md#draft-an-execution-ticket) and the [issue template](../SKILL.md#issue-template), keeping ticket-specific evidence and consequential engineering choices with each draft and shared scope on the parent. Choose the ticket sizes and dependencies yourself.

Present the proposed breakdown in delivery order (deliverable, direct blockers, owner). Ask one question at a time only for unresolved product, priority, or scope calls (naming outcome, options, and recommendation) and update drafts before moving to the next. Return the breakdown for draft-only requests, or get operator approval for new scope before publishing.

## Publish

- **Standalone problem (one agreed result, no spec or plan):** publish the reviewed ticket on the existing work issue as `mmw:ticket` with its queue label and return its URL.
- **From a spec or plan:** ensure the spec issue (and plan issue, if any) is published via [to-spec](../../to-spec/SKILL.md#publish) or [Open](../SKILL.md#open). Publish or reuse child tickets in dependency order (blockers first) as `mmw:ticket` with their queue label, attach each as a direct GitHub sub-issue of the spec issue, link the plan issue and its phase or outcomes when split from a plan, and set native **Blocked by** edges.

Read back asynchronous or unconfirmed mutations (GraphQL sub-issue parent and **Blocked by** edges) on published tickets, relying on confirmed `gh` output for routine body and label writes, and return links in delivery order plus the parent link. On operator authorization, pass the `ready-for-agent` tickets on the **ticket frontier** (all direct blockers complete) to the execution playbook, which opens one linked [pull request](../../mmw-mode/playbooks/opening-a-pr.md) per code ticket (human actions and read-only tasks record results on the issue without a PR).
