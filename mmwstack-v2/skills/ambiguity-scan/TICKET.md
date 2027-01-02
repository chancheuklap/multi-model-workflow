# Ticket review

Follow the reviewer contract in [SKILL.md](SKILL.md#reviewer-contract) for the whole batch or the single execution ticket requested for review.

## Compliance

Read the supplied `/to-tickets` drafting rules, breakdown and applicable ticket template. Check intended labels, links and dependencies from the supplied metadata. Expect one type (`mmw:ticket`) and one next actor (`ready-for-agent`, `ready-for-human` or `needs-triage`), or `execution-paused` without a queue. Check that the actor matches the assignment and the parent spec stays out of the queue. Distinguish draft requirements from actions due at publication, handoff or closure.

## Substance

- **Ownership.** Account for work already proved or assigned before mapping each remaining change to its responsible ticket. Flag gaps, duplicate implementation and scope creep. Two tickets can cite the same expected result when one delivers it and another independently verifies it. Compare the work each assignee performs.
- **Dependencies.** For each blocker, what result does the assignee need before starting? Look for missing prerequisites, cycles and needless sequencing. Sharing a parent alone creates no dependency. Check that a shared prerequisite delivers a usable result and that any staged migration has a safe order and final proof.
- **Delivery and proof.** Can a fresh assignee complete the agreed slice and demonstrate each outcome from the ticket and its sources? Trace the chosen approach, prototypes, review gates and expected results into the work and acceptance checks. Walk the tickets in dependency order. Check that setup and evidence cover every affected surface and that someone verifies the combined result. Call the Skill tool with "principle" and apply **Name the Silent Failure**. Flag a check that proves only that an action ran, or a human task with no way to confirm its result.
- **Originals.** Check selected sections against the full original for omitted stories, constraints, dependencies or proof. Inspect the preview if boundaries are unclear. Require the full parent if coverage is uncertain.
