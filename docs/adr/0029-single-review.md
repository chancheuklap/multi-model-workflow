# Run each review once and hand corrections directly to Shipping

- **Status:** Accepted
- **Decision source:** Operator direction on 2026-12-29. Supersedes the repair and re-verification policy in [ADR 0020](0020-autopilot-verification-opportunities.md).

## Context

A new commit could restart comment cleanup. A failed verdict required a second verifier, and project repairs sent the same findings back through Verify. Each extra assignment cost time and could reopen settled work.

## Decision

Spend each agreed check once per original scope. For a source ticket the PR owner prepares the change, Comment Sicko deletes eligible comments in one pass, and one independent verifier reports all findings. The same owner resolves them together. Project review axes each run once on the combined branch. Their consolidated correction goes straight to Shipping.

Keep the original FAIL or project finding references. Record the owner's explicit resolution for the new ready revision under unchanged criteria. Record delivery as REPAIRED. Only an independent verifier can publish PASS. A changed head alone carries no authority. Missing evidence stays unresolved. A proven non-start spends no review. Preserve approval, automated checks, branch protection, merge confirmation and deployment requirements.

## Consequences

The owner assumes responsibility for the correction. No independent agent validates it again. Recovery reads existing receipts and cannot create another assignment for the same review. Historical verdicts stay intact.
