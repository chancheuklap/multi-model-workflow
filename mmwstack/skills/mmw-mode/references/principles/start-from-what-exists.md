# Start From What Exists

**Does not apply** to trivial changes in existing code, to fixing a bug in place, or when the implementation approach is already settled.

**Why:** A search the reply records is checkable, and the next agent does not repeat it.

**Pattern:**
- Before you propose an approach or write non-trivial code, reuse applicable search evidence from earlier steps and search for what remains. First this repository, sibling repositories in scope, and the material the task names: a helper, module or pattern that already does it. A local implementation that meets the need can settle the search.
- If a gap remains, look for prior art in relevant open-source projects and package registries. Look for what covers 80% of the need, not an exact-name match, and read at least one implementation file of each serious candidate, not only its README.
- Then decide one of three: use it as is, fork or extend it, or build it yourself.
- Cite the implementations that informed the decision and say why you chose to reuse, extend, or build.
- Stated figures such as stars, last commit or downloads are ones you saw, never estimated.
