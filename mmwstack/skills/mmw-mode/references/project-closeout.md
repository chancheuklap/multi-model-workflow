# Project closeout

1. Run read-only [code-review](../../code-review/SKILL.md) once on `project/<slug>`. Do not repeat it after repairs unless asked. Report judgment calls with your recommendation. File separate tickets for unrelated defects.
2. Put in-scope blocking findings in one dedicated execution ticket via [to-tickets](../../to-tickets/SKILL.md#open). Run it through [Autopilot-full](../playbooks/autopilot-full.md) as a verified PR into `project/<slug>`.
3. Land upkeep through verified PRs into `project/<slug>`. Never push upkeep directly.
   - For affected skills, run [maintain-verification-skill](../../maintain-verification-skill/SKILL.md) and [maintain-formal-verification-skill](../../maintain-formal-verification-skill/SKILL.md).
   - For new uncovered surfaces or high-risk invariants, use [create-verification-skill](../../create-verification-skill/SKILL.md) or [create-formal-verification-skill](../../create-formal-verification-skill/SKILL.md) as appropriate.
   - If domain terms changed, check the glossary via [domain-modeling](../../domain-modeling/SKILL.md).
4. If the integration branch advanced, merge `origin/<integration>` into `project/<slug>`. Never rebase or force-push the project branch.
5. Open the summary PR into the integration branch per [Opening a PR](../playbooks/opening-a-pr.md). Run `scripts/check` on the merge result and retain the exact summary PR head SHA and integration tip that passed. This suffices because the child PRs were independently verified and the project branch was reviewed as a whole. **Wait for the operator's go in chat.** Then follow [Shipping](../playbooks/shipping.md) steps 2 and 3.

Report the reviewed commit, findings, judgment calls, repairs, upkeep outcomes (`verify`, `formal-verify`, `domain-modeling` or `n/a`) and summary PR link.
