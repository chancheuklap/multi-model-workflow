# Assign child delivery to Autopilot-full and final delivery to Shipping

- **Status:** Accepted
- **Decision source:** Operator direction for [#2091](https://github.com/chancheuklap/multi-model-workflow/issues/2091). Supersedes the placement of Babysit in [ADR 0009](0009-two-tier-prompt-chain-and-retire-worker-and-show-me-your-work.md), universal Shipping entry in [ADR 0010](0010-unify-shipping-merge-ownership-and-watch-merge.md) and the destination of child corrections in [ADR 0029](0029-single-review.md).

## Context

The coordinator was sent into final delivery on every child merge. Role instructions and recovery details were spread across references. A heading link can load the entire file, including instructions for unrelated phases and actors.

## Decision

Keep the normal path together for each reader. The writer uses Opening a PR. Babysit handles status or a readiness problem. The coordinator owns the ticket queue, independent verification assignments, repairs and child merges through Autopilot-full. The project enters Shipping once when the required results are complete. A standalone PR enters Shipping directly.

Shipping owns project review, scoped updates to both verification skill families and the glossary, and final delivery. A verifier executes the applicable behavioral and formal methods. Keep requirements at the step that produces or judges the evidence. Use separate references for independently skippable branches.

## Consequences

Keep one review per agreed scope. A child correction returns to its coordinator as REPAIRED. A project correction stays in Shipping. Both preserve the original findings. The direct operations and native paths share landing protections. A summary binds approval to the checked combination and verifies the actual merge tree before completion. No new merge authority follows from the routing change.
