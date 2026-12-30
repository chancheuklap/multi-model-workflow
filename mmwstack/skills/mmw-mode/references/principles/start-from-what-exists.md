# Start From What Exists

Learn from the best existing solutions before designing your own. Reuse what fits, adapt what nearly fits, and build only what remains unsolved.

**Why:** Building what already exists costs the build and then the upkeep, and usually ends worse than the thing that others have already used and fixed. Even when you cannot reuse their code, you can learn from their design, the tradeoffs they made, and the failures they encountered.

**Pattern:**

- **Start close to home.** For a small local helper, check the adjacent implementations and test fixtures. For a broader choice, check the repository, sibling repositories in scope, the material the task names, and what the platform already provides. Reuse applicable findings from earlier work.
- **Check history when it can change the choice.** Search issues, pull requests (including review discussions), and commits when a proposal would revive a removed or rejected solution, when an existing design's rationale is unclear, or when a substantial decision depends on prior attempts. Check why a solution was changed, removed, or rejected before bringing it back.
- **Look beyond the repository for open, nontrivial choices.** Search GitHub and the relevant package registries before the general web. A working local implementation can settle a reuse decision. When the design itself is open, study how others have solved the problem even if a local implementation already exists.
- **Study the solution.** Look for what covers 80% of the need, not an exact-name match. Read at least one implementation file of each serious candidate, not only its README. Where the design matters, look into why it took that shape, what alternatives were rejected, and what broke in practice.
- **Decide what to reuse.** Use it as is, fork or extend it, or build it yourself. Building from scratch requires a real search and a concrete reason why the best existing alternatives fall short. Even then, carry forward what you learned from them.
- **Carry the evidence forward.** Cite the implementations and historical decisions that informed your choice. Say what you learned and why you chose to reuse, extend, or build. Pass the relevant sources, design lessons, and tradeoffs to whoever continues the work through the existing decision record or brief. Stated figures such as stars, last commit or downloads are ones you saw, never estimated.

Stay within the permitted sources and flag any evidence gap that could change the decision. Search again when the question changes or existing findings no longer support the choice.
