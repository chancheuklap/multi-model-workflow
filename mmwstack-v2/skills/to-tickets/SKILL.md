---
name: to-tickets
description: Break a plan, spec, or the current conversation into a set of tracer-bullet tickets, each declaring its blocking edges, published to GitHub Issues with native blocking links.
disable-model-invocation: true
---

# To Tickets

Break a plan, spec, or conversation into a set of **tickets**: tracer-bullet vertical slices, each declaring the tickets that **block** it.

Use GitHub Issues. Before writing, check the target with `gh repo view --json nameWithOwner`, especially in a fork. Keep repository labels. Create only missing workflow labels needed for the operation with `gh label create`.

For intake or investigation, use `mmw:problem` as the only type on the team’s work issue. Add `needs-triage` only for a pending operator decision on an unpaused problem. Link an external report and leave the original intact.

## Process

### 1. Gather context

Work from whatever is already in the conversation context. If the user passes a reference (a spec path, an issue number or URL) as an argument, fetch it and read its full body and comments.

### 2. Explore the codebase (optional)

If you have not already explored the codebase, do so to understand the current state of the code. Follow the repository’s glossary map when present. Ticket titles and descriptions should use the project's domain glossary vocabulary, and respect ADRs in the area you're touching.

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

### 3. Draft vertical slices

Break the work into **tracer bullet** tickets. Call the Skill tool with "technical-writing" for all prose (skip `writing-for-agents`).

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Whenever the spec or your own analysis suggests creating or updating a `verify-<app>` or `formal-verify-<area>` skill, outline the affected area and intended coverage in the relevant ticket, leaving the implementer to investigate and choose the approach.

Call the Skill tool with "principle" and apply **Separate Before Serializing Shared State** before settling direct blockers or sequencing edits to a shared symbol.

Give each ticket its **blocking edges**: the other tickets that must complete before it can start. A ticket with no blockers has no prerequisite work.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory), each batch its own ticket blocked by the expand, keeping CI green batch to batch because the old form still exists. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migrate batch. When even the batches can't stay green alone, keep the sequence but let them share an integration branch that all block a final integrate-and-verify ticket; green is promised only there.

Draft a single ticket at `/tmp/mmw/tickets/<repo>-<slug>.md`. For a batch, draft one file per ticket under `/tmp/mmw/tickets/<repo>-<slug>/`.

Call the Skill tool with "ambiguity-scan" at the **Ticket** stage once on the complete set of drafts. Supply this skill’s drafting rules, breakdown, issue template, intended labels, parents and direct blockers. Resolve open points against the sources, the repository, and approved decisions.

### 4. Quiz the user

Present the proposed breakdown as a numbered list. For each ticket, show:

- **Title**: short descriptive name
- **Blocked by**: which other tickets (if any) must complete first
- **What it delivers**: the end-to-end behaviour this ticket makes work

Ask the user:

- Does the granularity feel right? (too coarse / too fine)
- Are the blocking edges correct: does each ticket only depend on tickets that genuinely gate it?
- Should any tickets be merged or split further?

Iterate until the user approves the breakdown.

### 5. Publish the tickets to GitHub Issues

Publish the approved tickets in dependency order (blockers first) so each ticket's blocking edges can reference real identifiers. Reuse existing tickets. For one standalone assignment, convert the team's problem in place, retaining the original report and evidence. When splitting a spec, make each ticket its direct sub-issue. Leave the parent spec open and unchanged with its `mmw:spec` label and no queue.

Use `mmw:ticket` as the only type. Replace the previous queue with one next actor per active ticket:

- `ready-for-agent` for agent work, including read-only assignments.
- `ready-for-human` for a human action.
- `needs-triage` for an operator decision.

Set `execution-paused` and omit the queue for paused work, including new tickets in a paused scope.

Use `gh issue create --parent <parent> --blocked-by <n>,<n>` as applicable, or `gh issue edit` with `--add-sub-issue` on the parent and `--add-blocked-by` on the dependent. Use full issue URLs for cross-repository blockers. Read back the parent, direct blockers and labels. Report any missing relationship before handing off.

Work the **frontier** only when authorized. Select open, unpaused, unclaimed agent tickets whose blockers are all done. For a purely linear chain that means top to bottom.

<issue-template>

## Parent (optional)

The parent issue's title followed by its GitHub URL.

## What to build

The end-to-end behaviour this ticket makes work, from the user's perspective, not layer-by-layer implementation.

## Acceptance criteria

- [ ] Criterion 1
- [ ] Criterion 2

## Blocked by

- A reference to each blocking ticket, or "None". Omit this section when blockers were set as native edges.

</issue-template>

Avoid specific file paths or code snippets: they go stale fast. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.
