### Opening a PR

Invoked at the end of every other playbook.

Work from a git worktree off trunk, and keep unrelated work out of it. Trunk is the integration branch for a standalone ticket and `project/<slug>` for a multi-PR spec or plan (or the project branch the operator names). Give each delegate its own worktree off the assigned base. Rebase into small, landable commits.

Before commit, run [deslop](../../deslop/SKILL.md) over the diff. Before review, run [no-comments](../../no-comments/SKILL.md) on every PR that touches source code so both new and stale legacy comments, bad suppressions, and workarounds in touched files are cleaned; skip `no-comments` only when zero source-code files changed.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Keep the body under 40 lines using the project's glossary and these `##` headings in order, dropping empty sections:

- `## Why`: state the problem and approach, and link the execution ticket.
- `## What changed`: summarize the change in one bullet, or use a compact diagram from [PR visuals](../references/opening-a-pr/visuals.md) when visual structure clarifies the diff.
- `## Scope`: name what the change covers and leaves out.
- `## Tradeoffs`: include only rejected alternatives a reviewer would ask about.
- `## Blast Radius`: open with `**Door:** <one-way or two-way>`, then name who or what the change touches.
- `## Verification`: show the real run and outcome, before and after, using `verify-<app>` ([verify-this](../../verify-this/SKILL.md) only if none matches) and every matching `formal-verify-*` skill at equal weight when `covered code` or guarded state changed per [maintain-formal-verification-skill](../../maintain-formal-verification-skill/SKILL.md#delivery-and-pr-verification-checklist). Include the `SUMMARY` line from `scripts/check`. For performance, give one primary number with its unit and link full results.

Open one ready PR per assigned code ticket with `gh pr create` (never `--draft`); if the ticket already links an open PR for this work, continue on it. Stack follow-ups by base branch, basing each dependent PR on its parent's exact tip and moving it onto trunk as the parent merges per `playbooks/shipping.md` step 4. Never squash.

**Ticket links and Handoff.** The main chat is the single writer for GitHub issue updates and closure:

- Default-branch PR: write `Closes #<issue>` (or `Closes owner/repo#<issue>`) in the body for each completed issue.
- Project-branch, parent-PR-branch, or release-branch PR (`dev`/`development` into `main`): use plain `#<issue>` (or `owner/repo#<issue>`) references without a closing keyword. Release-branch PRs reference tickets already closed on the integration branch. When retargeting a stacked PR onto the default branch per `playbooks/shipping.md` step 4, add `Closes #<issue>` for its still-open ticket. When merging `project/<slug>` into the default branch, include `Closes #<issue>` for each completed ticket so GitHub populates Development links.
- Readback: on non-default-branch PRs and any retarget or body edit, run `gh pr view <pr> --json baseRefName,headRefName,body` to confirm the saved base branch and closing-keyword or issue-link state (local default-branch PRs are also checked by hooks).
- Handoff: when the main chat opens the PR, it writes the PR URL into the ticket's `Handoff` with Update in [to-tickets](../../to-tickets/SKILL.md#update). A delegated `PR owner` sends `{ticket URL, PR URL, head SHA}` back to the main chat without editing GitHub issues.

Opening a PR does not start a babysit. An Autopilot owner's brief assigns its babysit after the code-ready report.
