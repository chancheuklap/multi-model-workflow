# Ticket review

Follow the [Reviewer contract](../SKILL.md#reviewer-contract) for the whole batch or the single execution ticket requested for review.

## Compliance

Read [the execution ticket standard](../../to-tickets/references/ticket.md) for drafting rules and the issue template. For a breakdown, read [Split a spec](../../to-tickets/references/split.md). Apply the [formal verification ticket requirements](../../mmw-mode/references/formal-verify-contract.md#spec-and-ticket-contract) when relevant. Check intended labels, links and dependencies from the supplied metadata. Distinguish draft requirements from actions due at publication, handoff or closure.

## Substance

- **Ownership.** Account for work already proved or assigned before mapping each remaining change to its responsible ticket. Flag gaps, duplicate implementation and scope creep. Two tickets can cite the same expected result when one delivers it and another independently verifies it. Compare the work each assignee performs.
- **Dependencies.** For each blocker, what result does the assignee need before starting? Look for missing prerequisites, cycles and needless sequencing. Sharing a parent alone creates no dependency. Check that a shared prerequisite delivers a usable result and that any staged migration has a safe order and final proof.
- **Delivery and proof.** Can a fresh assignee complete the agreed slice and demonstrate each outcome from the ticket and its sources? Trace the chosen approach, prototypes, review gates and expected results into the work and acceptance checks. Walk the tickets in dependency order. Check that setup and evidence cover every affected surface and that someone verifies the combined result. Apply [principle-name-the-silent-failure](../../mmw-mode/references/principles/name-the-silent-failure.md). Flag a check that proves only that an action ran, or a human task with no way to confirm its result.
- **Originals.** Check selected sections against the full original for omitted stories, constraints, dependencies or proof. Inspect the preview if boundaries are unclear. Require the full parent if coverage is uncertain.
