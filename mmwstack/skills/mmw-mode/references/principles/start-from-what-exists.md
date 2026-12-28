# Start From What Exists

Search before choosing an unsettled design or nontrivial implementation. Skip trivial changes, in-place fixes and settled approaches.

**Why:** Citing the implementations behind a decision lets the next agent check and reuse the evidence.

**Pattern:**
- Reuse applicable search evidence from earlier steps. Check this repository, relevant sibling repositories in scope and the supplied material for a helper, module or pattern that fills the remaining gap. A local implementation that meets the need can settle the search.
- If a gap remains, look for prior art in relevant open-source projects and package registries. Look for what covers 80% of the need, not an exact-name match, and read at least one implementation file of each serious candidate, not only its README.
- Then decide one of three: use it as is, fork or extend it, or build it yourself.
- Cite the implementations that informed the decision and say why you chose to reuse, extend, or build.
- Stated figures such as stars, last commit or downloads are ones you saw, never estimated.
