# Subtract Before You Add

When considering a new mechanism or changing an existing structure, remove complexity first when the removal stands alone, then ship the smallest change that solves the problem. Keep one source of truth instead of threading duplicate flags, layers, or abstractions.

During planned refactors and migrations, leave the design simpler and more capable behind the same or smaller surface than you found it. On bounded bug fixes or feature tickets, keep subtractions strictly within task scope instead of launching drive-by refactors.

- Keep coupled changes together until the behavior checks pass.
- During planned migrations and rewrites, converge on the target architecture instead of preserving throwaway compatibility shims when neither an external installed base nor an in-progress migration depends on the old form.
- Simplify prompts on model upgrades and skill edits per [writing-for-agents](../../../writing-for-agents/SKILL.md#pruning).
- When a reference has no novel content, redirect its callers and delete it rather than leaving a stub.
- When adding a validator, parser, or guard, name the observed failure, concrete risk, or requirement that justifies it. Revert diagnostic changes the evidence no longer supports.

**Keep intact.** Whatever you simplify, keep security, error handling that prevents data loss, accessibility, and anything the task explicitly asks for.
