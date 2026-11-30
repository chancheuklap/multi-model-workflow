### Opening a PR

Invoked at the end of every other playbook.

Work from a git worktree off trunk, and keep unrelated work out of it. Trunk is the integration branch for a standalone ticket and `project/<slug>` for a multi-PR spec or plan (or the project branch the operator names). Give each delegate its own worktree off the assigned base. Rebase into small, landable commits. Run [deslop](../../deslop/SKILL.md) over the diff before commit and [no-comments](../../no-comments/SKILL.md) before review on every PR touching source code (cleaning both new and stale legacy comments, bad suppressions, and workarounds in touched files; skip only when zero source-code files changed).

Title: `type(scope): subject`, naming a real symbol when one carries the change. The PR description is a **Human-only** one-minute briefing under 40 lines written through [technical-writing](../../technical-writing/SKILL.md), [unslop](../../unslop/SKILL.md), [principle-write-for-where-it-is-read](../references/principles/write-for-where-it-is-read.md), [principle-anchor-every-reference](../references/principles/anchor-every-reference.md), and [principle-explain-the-number](../references/principles/explain-the-number.md) for any metrics. Use the project's glossary and these `##` headings in order, dropping empty sections:

- `## Why`: state the problem and approach, and link the execution ticket.
- `## What changed`: summarize the change in one bullet, or use the smallest [PR visual](../references/opening-a-pr/visuals.md) when visual structure makes the change clearer.
- `## Scope`: always name what the change covers and leaves out.
- `## Tradeoffs`: include only rejected alternatives a reviewer would otherwise ask about.
- `## Blast Radius`: open with `**Door:** <one-way or two-way>`, then name who or what the change touches.
- `## Verification`: show the real run and its outcome, before and after, using `verify-<app>` ([verify-this](../../verify-this/SKILL.md) only if none matches) and every matching `formal-verify-*` skill at equal weight when `covered code` or guarded state changed per [maintain-formal-verification-skill](../../maintain-formal-verification-skill/SKILL.md#delivery-and-pr-verification-checklist). Include the `SUMMARY` line from `scripts/check` for repository checks per the [repo-checks moment rules](../../repo-checks/references/checks.md#moment-rules). For performance, give one primary number with its unit and link the full results. Attach screenshots or video when they prove a claim.

Open one PR for the assigned code ticket. If the ticket already links an open PR for this work, continue on it. Stack follow-ups by base branch. Branch independent work from trunk. Base each dependent PR on its parent's exact tip. As the parent merges, move its child onto trunk per `playbooks/shipping.md` step 4.

Open PRs ready with `gh pr create` without `--draft`; never squash. If a PR is a draft, mark it ready and confirm the saved status.

**Links.** The PR owner writes the ticket link in the PR body and reads back the saved PR metadata before handoff; the main chat is the single writer for GitHub issue updates and closure:

- Default-branch PR: PR owner writes `Closes #<issue>` (or `Closes owner/repo#<issue>` for another repository) in the body for each issue the PR completes. Main chat records `Result` on each ticket with Update in [to-tickets](../../to-tickets/SKILL.md#update) and verifies closure after merge.
- Project-branch, parent-PR-branch, or release-branch PR (`dev`/`development` into `main`): PR owner names its ticket as a plain `#<issue>` (or `owner/repo#<issue>`) reference without a closing keyword (release-branch PRs reference tickets already closed on the integration branch). When retargeting a stacked PR onto the default branch per `playbooks/shipping.md` step 4, add `Closes #<issue>` (or `Closes owner/repo#<issue>`) for its still-open ticket. Because GitHub neither shows a Development link nor auto-closes issues on non-default-branch merges, the main chat records `Result` and closes each completed ticket right after its PR merges into `project/<slug>`; the later PR merging `project/<slug>` into the default branch still adds `Closes #<issue>` (or `Closes owner/repo#<issue>`) for each completed ticket so GitHub populates the Development PR link and satisfies default-branch checks.
- Readback: apply [principle-prove-it-works](../references/principles/prove-it-works.md). On non-default-branch PRs and any retarget or body edit, the PR owner reads back `gh pr view <pr> --json baseRefName,headRefName,body` and fixes any missing or wrong link while preserving the PR text (local default-branch PRs are also checked by hooks).

As soon as the PR opens, when the main chat opened it directly it records the PR URL in the ticket body's `Handoff` with Update in [to-tickets](../../to-tickets/SKILL.md#update); a delegated `PR owner` sends `{ticket URL, PR URL, head SHA}` to the main chat without editing GitHub issues, and the main chat immediately records the PR URL in `Handoff`. Opening a PR does not start a babysit. An Autopilot owner's brief assigns its babysit after the code-ready report.
