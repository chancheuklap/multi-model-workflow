# Subtract Before You Add

When evolving a system, remove complexity first when the removal stands alone, then ship the smallest change that solves the problem. Keep one source of truth instead of threading duplicate flags, layers, or abstractions.

During planned refactors and migrations, leave the design simpler and more capable behind the same or smaller surface than you found it. On bounded bug fixes or feature tickets, keep subtractions strictly within task scope instead of launching drive-by refactors.

- Keep coupled changes together until the behavior checks pass.
- Cut before you polish (get to the minimum before investing in quality)
- During planned migrations and rewrites, converge on the target architecture instead of preserving throwaway compatibility shims when neither an external installed base nor an in-progress migration depends on the old form
- Design for observed usage, not speculative edge cases
- On model upgrades and skill edits, call the Skill tool with "writing-for-agents" and follow **Pruning** to simplify prompts.
- When a reference has no novel content, redirect its callers and delete it rather than leaving a stub
- Never ship speculative "might help" fixes, cleanups, or belt-and-suspenders tweaks without evidence; revert what evidence does not justify
- When a fix adds a validator, parser, or guard, name the observed failure it would have prevented or the requirement it enforces.

**Keep intact.** Whatever you simplify, keep security, error handling that prevents data loss, accessibility, and anything the task explicitly asks for.
