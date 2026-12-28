# Split a spec

Read the agreed spec or request, its discussion, approved prototypes, and existing tickets. Read supplied references in full, including issue comments. For multiple deliverables without a spec, call [to-spec](../../to-spec/SKILL.md) for the spec alone. Preserve any draft-only instruction.

Respect local ADRs. Trace the affected area directly or via [research](../../research/SKILL.md).

Compare each agreed outcome with current behavior at the point where it can be verified. Record evidence for what already works on the parent or in the draft. If the evidence covers everything, return it. Reuse matching tickets and assign each remaining change to one independently verifiable execution ticket.

Resolve engineering choices against the repository. If an authorized [prototype](../../mmw-mode/playbooks/prototype.md) changes an agreed decision, settle the change on the work issue and update the [spec](../../to-spec/SKILL.md#publish) before drafting affected tickets.

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

Break work into **vertical slices** per [principle-sequence-verifiable-units](../../mmw-mode/references/principles/sequence-verifiable-units.md).

## Vertical slices

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Apply [principle-separate-before-serializing-shared-state](../../mmw-mode/references/principles/separate-before-serializing-shared-state.md) before settling direct blockers or sequencing edits to a shared symbol. For a coordinated internal migration where all callers move together, use [Refactoring](../../mmw-mode/playbooks/refactoring.md); when old and new forms must coexist, use expand-contract below.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory). Give each batch that can pass checks on its own a ticket blocked by the expansion, keeping CI green batch to batch because the old form still exists. Group batches that can only pass together as steps within one ticket and verify their combined result before that ticket lands. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migration ticket.

## Draft the tickets

Draft each outcome per [Draft an execution ticket](../SKILL.md#draft-an-execution-ticket) and the [issue template](../SKILL.md#issue-template), keeping ticket-specific evidence and consequential engineering choices with each draft and shared scope on the parent.

For a long parent, use the ticket's `Parent` section to link the applicable original story, shared constraints, dependencies and proof obligations. Record the live parent issue's `updatedAt` with the links if they cover the full applicable scope for [section selection](../../mmw-mode/references/original-requirements.md). Include global rules outside the selected story. Keep the exact expected results in `Acceptance criteria`.

Choose ticket sizes and dependencies yourself. Make a shared prerequisite a ticket when it delivers a usable result. Add a direct blocker only when another ticket needs that result to start. Keep steps within one assignment in `Agreed work`. Assign combined verification when separate checks cannot prove the whole outcome.

Present the proposed breakdown in delivery order (deliverable, direct blockers, owner). Ask one question at a time only for unresolved product, priority, or scope calls (naming outcome, options, and recommendation) and update drafts before moving to the next. Return the breakdown for draft-only requests, or get operator approval for new scope before publishing.

## Publish

- **Standalone problem (one agreed result, no spec):** publish the reviewed ticket on the existing work issue as `mmw:ticket` with its queue label and return its URL.
- **From a spec:** publish the reviewed [spec](../../to-spec/SKILL.md#publish) first if needed. Publish or reuse child tickets in dependency order (blockers first) as `mmw:ticket` with their queue label. Attach each directly to the spec issue and set native **Blocked by** edges.

Read back asynchronous or unconfirmed mutations (GraphQL sub-issue parent and **Blocked by** edges) on published tickets, relying on confirmed `gh` output for routine body and label writes, and return links in delivery order plus the parent link. On operator authorization, pass the `ready-for-agent` tickets on the **ticket frontier** (all direct blockers complete) to the execution playbook, which opens one linked [pull request](../../mmw-mode/playbooks/opening-a-pr.md) per code ticket (human actions and read-only tasks record results on the issue without a PR).
