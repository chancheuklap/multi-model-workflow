# Verify each revision against existing evidence

2026-12-26 · [Decision #2004](https://github.com/chancheuklap/multi-model-workflow/issues/2004)

## Context

In [the workflow change](https://github.com/chancheuklap/multi-model-workflow/pull/2003) a guide edit selected the same test group as the merge watcher. Independent verifiers also chose extra suites outside repository selection. A new revision made the entire tree a different cache key even if the edit touched one check.

## Decision

The repository defines which tests apply. The check engine selects against the full branch diff, then uses the latest clean passing run on the same base to reuse unaffected checks on descendant commits. The engine treats unknown impact as a reason to run. The push hook uses the same mechanism.

A read-only verifier may need a disposable checkout, where the worktree cache is empty. Hand off the run record so the verifier can replay selection and audit the results from either checkout. Compare each acceptance criterion with evidence for the current revision, carry forward unaffected observations, and exercise the gaps. Group known edits before dispatch. This extends [ADR 0010](0010-unify-shipping-merge-ownership-and-watch-merge.md) while preserving its exact merge revision, formal checks, and operator approval.
