# Start From What Exists

**Every design and every implementation starts from what already exists.**

Learn from the best existing solutions before designing your own. Reuse what fits, adapt what nearly fits, and build only what remains unsolved.

**Why:** Building what already exists costs the build and then the upkeep, and usually ends worse than the thing that others have already used and fixed. Even when you cannot reuse their code, you can learn from their design, the tradeoffs they made, and the failures they encountered.

**Pattern:**

- **Search before you design.** Before you propose an approach or write non-trivial code, look for implementations of the same thing, libraries that cover it, and projects that solve the same problem in another form. Reuse applicable findings from earlier work. Search again when the question changes, the evidence is incomplete, or the findings are no longer reliable.
- **Start close to home.** Check this repository, sibling repositories in scope, the material the task names, and what the platform already provides. Search GitHub issues, pull requests (including review discussions), and commit history in the relevant repositories for earlier attempts. Check why a solution was changed, removed, or rejected before bringing it back.
- **Look beyond the repository.** Search GitHub and the relevant package registries before the general web. A working local implementation can settle a reuse decision. When the design itself is open, study how others have solved the problem even if a local implementation already exists.
- **Study the solution.** Look for what covers 80% of the need, not an exact-name match. Read at least one implementation file of each serious candidate, not only its README. Where the design matters, look into why it took that shape, what alternatives were rejected, and what broke in practice.
- **Decide what to reuse.** Use it as is, fork or extend it, or build it yourself. Building from scratch requires a real search and a concrete reason why the best existing alternatives fall short. Even then, carry forward what you learned from them.
- **Carry the evidence forward.** Cite the implementations and historical decisions that informed your choice. Say what you learned and why you chose to reuse, extend, or build. Pass the relevant sources, design lessons, and tradeoffs to whoever continues the work through the existing decision record or brief. Stated figures such as stars, last commit or downloads are ones you saw, never estimated.

**Scope:** Stay within the permitted sources and flag any evidence gap that could change the decision.

- **Local capabilities and project history.** Always check both before adding a helper, module, script, tool, or skill, even within a settled approach.
- **External research.** Skip it for trivial changes, in-place bug fixes, and decisions already settled by the operator or an agreed spec. If the task leaves a new design or nontrivial implementation choice open, research that choice.
