# Preserve Autopilot verification opportunities in existing assignment records

- **Status:** The repair and repeat verification policy is superseded by [ADR 0029](0029-single-review.md). Other recovery rules remain in force.
- **Decision:** [Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007), Stories 8 and 9. [Execution ticket #2013](https://github.com/chancheuklap/multi-model-workflow/issues/2013).

## Context

A lost launch reply and a lost verdict need different recoveries. The native host can accept a launch without returning its response. A verifier can finish and publish directly while the PR owner loses the reply. Revisions, sessions and hosts can also change during an assignment.

## Decision

Use the original repository, assignment and agreed outcome across revisions and hosts. Bind a project repair to its original review and consolidated findings. Retain evidence of starts, published outcomes, repair allocations and pauses in the existing native dispatch or PR records. The same reconciliation and attempt rules apply with a CLI or native tools. [Verification limits](https://github.com/chancheuklap/multi-model-workflow/blob/be26f136b658e4f0bcd8b5e65fd4d3baa507146b/mmwstack/skills/mmw-mode/references/verification-limits.md) defines the decision surface.

A confirmed start spends the opportunity. A second launch of the same attempt requires proof the first never started and cannot still start. A first ordinary FAIL allows one repair and one fresh Verify. A project repair has its repair allocated and receives one Verify. Preserve a terminal failure with its evidence and the coordinator receipt, and pause that scope until the operator changes its disposition. Each applicable review axis retains its first result.

## Consequences

Revision-based Evidence Reuse still follows [ADR 0016](0016-verify-changes-against-existing-evidence.md) and Shipping. The portable decision helper reads reconciled records. Native dispatch, evidence attribution, approval and the write that records them stay with the authorized callers under [ADR 0014](0014-separate-assignments-from-native-agents.md).

[Project closeout](https://github.com/chancheuklap/multi-model-workflow/blob/e96e978ad85e852a4c3f004ba74a4b0be4befefa/mmwstack/skills/mmw-mode/references/project-closeout.md) applies the recorded opportunities to the frozen project review and its one repair ticket. A repair delivery returns to closeout at upkeep. The summary uses the checked merge result and explicit operator approval of that candidate. This supersedes the ordinary repair-ticket routing in [ADR 0010](0010-unify-shipping-merge-ownership-and-watch-merge.md).
