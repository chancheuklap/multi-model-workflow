# Subtract Before You Add

Remove unnecessary complexity first when the removal stands alone. Keep coupled changes together until the behavior checks pass. Ship the smallest change that meets the requirement. Keep cleanup within the assigned scope.

- Cut before polishing. Keep one source of truth for each rule. Remove redundant references once callers can reach the rule directly.
- During migrations and rewrites, keep the same or smaller public surface where possible. Preserve compatibility while external users or an in-progress migration need it. Remove temporary paths once migration is complete.
- Require observed usage, failure evidence or an explicit requirement for fixes, cleanup and new validation. Revert unsupported changes. For a guard, name the failure it prevents or the requirement it enforces.
- For skill edits and model upgrades, follow [writing-for-agents](../../../writing-for-agents/SKILL.md#pruning).

Preserve security, error handling that prevents data loss, accessibility and explicit user requirements.
