# ADR 0012: Store Durable Research Reports in GitHub Issues with Chapter Chunking

- **Status:** Accepted
- **Date:** 2026-12-15
- **Issue:** [multi-model-workflow#1887](https://github.com/chancheuklap/multi-model-workflow/issues/1887)

## Context

Previously, `mmwstack/skills/research/SKILL.md` saved durable research reports to `docs/research/<topic>/README.md` with a `docs/research/README.md` index, optional `overview.html`, and `assets/`. An audit across all 13 registered repositories exposed four failure modes:

1. **Stale files pollute code search and agent context:** `multi-model-workflow/docs/research/` accumulated 466 legacy files, including copied third-party repositories and retired drafts that surface in local `rg` and glob searches.
2. **Git ceremony for ephemeral investigations:** Saving a read-only investigation required sibling worktrees, branch creation, index updates, commits, and PR merges.
3. **Fit within GitHub's payload limit:** GitHub enforces a hard limit of `65,536` characters per issue body or comment. Across the active repositories, recent `research` reports measured `11,387`–`28,743` characters—less than half the limit—with only one legacy multi-source dump (`80,873` characters) exceeding it.
4. **Clearer knowledge lifecycle:** Research is dated pre-decision material, whereas durable architectural, platform, and business constraints belong in `docs/adr/` or glossaries, and human visual companions belong in the HTML Portfolio.

## Decision

1. **GitHub Issues are the default store for durable `research` reports** (keeping [technical-writing](../../mmwstack/skills/technical-writing/SKILL.md) for authoring and main-chat synthesis, and preserving an explicit-path escape hatch only when the invoker explicitly requests a repository file path).
2. **Single-body vs. chapter-chunked threshold (`60,000` characters):**
   - Reports `<= 60,000` characters write directly into the issue body and update in place.
   - Reports `> 60,000` characters keep the issue body as a cover (problem/question, metadata, 2-sentence top-line summary, key comparisons/decisions, linked TOC pointing to each `#issuecomment-<id>`, and `Unresolved`) and split sections at heading boundaries into comments of `<= 60,000` characters prefixed with `<!-- research-part: k/N | updated: YYYY-MM-DD -->`.
   - Revisions edit existing `research-part` comments in place via `gh api` rather than appending contradicting follow-up comments; shrunk reports mark removed trailing parts `[SUPERSEDED]` and drop them from the TOC.
3. **Close every dedicated research issue immediately on completion:** Standalone research issues, `wayfinder:research` decision tickets, and dedicated child research issues opened under an ongoing parent problem or spec close as soon as the report is saved and read back. Closed issues stay readable and searchable via `gh issue view` and `gh issue list --search`.
4. **Retire repository `overview.html` and `assets/` defaults:** Human visual companions use `big-pics-little-words` (archived in HTML Portfolio when available) linked from the issue; large temporary files and report payload drafts stay under `/tmp/mmw/research/<repo>-<slug>/` (superseded `.scratch/<topic>/` per [ADR 0013](0013-unified-tmp-mmw-draft-directory.md)); durable facts distill into `docs/adr/` or glossaries with a back-link to the closed research issue.
5. **Archive and remove legacy `docs/research/` trees:** Repositories carrying `docs/research/` push an `archive/docs-research` remote branch before removing `docs/research/` from active integration and release branches.

## Consequences

- Read-only `research` and `Wayfinder` research tickets no longer create repository churn, worktrees, or PRs just to persist findings.
- Local code search stays free of dated investigation dumps while closed GitHub issues remain searchable and directly readable by all agents via `gh`.
- Non-text executable artifacts (such as reproduction scripts) do not live in GitHub issues; they remain temporary until promoted into real tests alongside a code change.
