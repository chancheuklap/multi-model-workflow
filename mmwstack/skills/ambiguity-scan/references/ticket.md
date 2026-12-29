# Ticket review

Apply the [Reviewer contract](../SKILL.md#reviewer-contract) to the complete batch or requested single ticket.

## Compliance

Use the [execution ticket standard](../../to-tickets/references/ticket.md) and, for a breakdown, [vertical slices](../../to-tickets/references/split.md#vertical-slices). Check intended labels, parent, links and blockers against supplied metadata. Judge the draft separately from publication, handoff and closure.

## Substance

- **Ownership.** Compare assignments with existing evidence and work. Flag gaps, duplicate implementation and scope creep. Delivery and independent verification may share an expected result.
- **Dependencies.** What result must each blocker supply before work starts? Check for missing prerequisites, cycles, needless sequencing, unusable shared work and unsafe migrations. A shared parent alone creates no dependency.
- **Delivery and proof.** In delivery order, could a fresh assignee demonstrate every promised result? Check selected sections against the full original for omitted stories, constraints, dependencies or proof. Inspect the preview if boundaries are unclear. Require the full parent if coverage is uncertain. Trace decisions, prototypes and review gates into acceptance checks. Look for [silent failures](../../mmw-mode/references/principles/name-the-silent-failure.md). Flag missing surfaces, unassigned combined proof, checks proving only that an action ran and human tasks without confirmation.
