# Subtract Before You Add

When evolving a system, remove complexity first, then ship the smallest change that solves the problem. Default to subtraction and one source of truth.

During planned refactors and migrations, leave the design simpler and more capable behind the same or smaller surface than you found it. On bounded bug fixes or feature tickets, keep subtractions strictly within task scope instead of launching drive-by refactors.

- Sequence removal before construction
- Cut before you polish (get to the minimum before investing in quality)
- Keep one source of truth instead of threading duplicate flags, layers, or abstractions
- During planned migrations and rewrites, converge on the target architecture instead of preserving throwaway compatibility shims when no external installed base depends on the old form
- Design for observed usage, not speculative edge cases
- No speculative validators, parsers, or guards beyond what the spec demands
- Simplify prompts on model upgrades and skill edits (strip legacy scaffolding, verification rituals, and forced reasoning scaffolds per [writing-for-agents](../../../writing-for-agents/SKILL.md))
- When a reference has no novel content, delete it rather than leaving a stub
- Never ship speculative "might help" fixes, cleanups, or belt-and-suspenders tweaks without evidence; revert what evidence does not justify
- When a fix adds a guard, name the observed failure it would have prevented or the requirement it enforces.

**Keep intact.** Whatever you simplify, keep security, error handling that prevents data loss, accessibility, and anything the task explicitly asks for.
