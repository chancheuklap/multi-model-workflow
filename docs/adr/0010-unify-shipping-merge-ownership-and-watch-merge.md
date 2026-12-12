# ADR 0010: Unify Shipping Merge Ownership, Add `watch-merge.mjs`, and Retire `watch-pr` and `playbooks/code-review.md`

- **Status:** Accepted
- **Date:** 2026-12-12
- **Issue:** [multi-model-workflow#1847](https://github.com/chancheuklap/multi-model-workflow/issues/1847)

## Context

An orchestration audit across all 22 playbooks, 44 skills, 11 managed repositories' `.github/workflows/`, and local chat transcripts exposed four coupled defects in PR delivery and landing:

1. **Duplicate `code-review` twin:** `autopilot-full.md` handed off to `/code-review project/<slug>`, which triggers the read-only `skills/code-review/SKILL.md` and silently dropped the repair and pre-merge upkeep steps isolated in `playbooks/code-review.md`.
2. **Stack-era `shipping.md` and duplicated verification rules:** Even after retiring `autopilot-stack.md`, `playbooks/shipping.md` retained stack-era steps (contiguous verified runs, child-PR retargeting, stack ceiling), while `autopilot-full.md` maintained conflicting copies of `git patch-id` and re-verification rules. Legacy stacked-PR wording remained in `autopilot-owner.md`, `opening-a-pr.md`, guides, and glossaries.
3. **Unwatched post-merge CI/CD deployments:** Across the managed repositories (`agentflow`, ERP/Account repos, `doudian-automation-worker`), real CI/CD pipelines trigger on `push` after merge into `dev`, `development`, or `main`, whereas PR validation runs locally via `scripts/check`. Four real post-merge CI/CD failures went unnoticed because `Autopilot-full` and ad-hoc chats ran `gh pr merge` directly without watching post-merge runs, and because the operator never merges PRs manually on GitHub web.
4. **Unused 3,785-line `watch-pr` package:** Across 283 historical chats mentioning it, `mmw-mode/scripts/watch-pr/watch-pr` ran 0 times, yet required `bootstrap.ts`, `commander`, `package.json`, `bun.lock`, and a `bun install` + `typecheck` pipeline in `.agents/checks.json`.

## Decision

1. **Rewrite `playbooks/shipping.md` as the single non-stacked landing and closeout playbook:**
   - **Step 1 (Independent verification and `patch-id` reuse):** Keep Tier 1/Tier 2 verification and `git patch-id` reuse (with `covered code` formal-verify reruns). For a `project/<slug>` -> integration-branch summary PR, `scripts/check` on the merge result suffices because each child PR already holds an independent verdict and `code-review` inspected the full branch.
   - **Step 2 (Merge and bookkeeping):** After explicit operator authorization in chat (never manual web merge), merge with `gh pr merge <pr> --merge` (never squash), verify merged state, update ticket `Result` and close via `to-tickets`, and finish local worktrees.
   - **Step 3 (Post-merge CI/CD watch):** Run `mmw-mode/scripts/watch-merge.mjs <owner/repo> <mergeCommit>` in the background until every workflow triggered on that commit reaches terminal state; report green completion or `--log-failed` diagnostics.
   - **Step 4 (Project-branch closeout, replacing retired `playbooks/code-review.md`):** Keep `skills/code-review/SKILL.md` strictly read-only. At the end of `Autopilot-full` on `project/<slug>`, run read-only `code-review`, route hard findings back into the `Autopilot-full` queue as ordinary verified tickets, land `verify`/`formal-verify`/glossary upkeep via verified PRs, absorb integration-branch drift via merge into `project/<slug>` (never rebase + force-push), open the summary PR, pause for operator chat authorization, and execute Steps 2 and 3.
2. **Route every PR merge through `Shipping`:** Update `mmw-mode/SKILL.md` so every PR merge follows `Shipping` (never squash; watch post-merge runs), and delegate `Autopilot-full` Step 5 and closeout directly to `Shipping`.
3. **Retire `watch-pr` and `bootstrap.ts`; add zero-dependency `watch-merge.mjs`:** Delete `mmw-mode/scripts/watch-pr/`, `bootstrap.ts`, `package.json`, and `bun.lock`, simplifying `.agents/checks.json` to zero-dependency `bun test`. Salvage the four proven GitHub edge cases into `watch-merge.mjs` (15-second registration grace window when active workflows exist, multi-run tracking on one commit SHA, strict pass set `success`/`skipped`/`neutral`, automatic `--log-failed`) and two concise lines in `Opening a PR` Babysit (`gh pr checks --watch --fail-fast` only when active PR checks exist; `"no checks reported"` exit 1 is clean; `BLOCKED` differs from `CONFLICTING`/`DIRTY`).

## Consequences

- `mmw-mode/scripts/` drops ~3,850 lines and all npm/lockfile dependencies while gaining deterministic unit-tested post-merge CI/CD coverage (`watch-merge.test.ts`).
- Every PR merge—whether a standalone ticket, a child PR, a `project/<slug>` summary PR, or an ad-hoc chat merge—shares one merge and post-merge watch path.
- Paired Home Repo install must update `~/.agents/scripts/test/check-migration.test.mjs` line 42 (which previously referenced `skills/mmw-mode/scripts/watch-pr/github.ts`) in the same install commit.
