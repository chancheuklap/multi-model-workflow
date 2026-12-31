# Dependency Graph

**Best for:** what depends on what, across packages, modules, or services — specifically to show two things a **tree** cannot structurally express: (a) a node with **more than one parent** (a shared dependency that several things converge on), and (b) a **cycle**. If neither appears in the data — every node has exactly one parent and nothing points backward — use Tree instead.

- **Ranked layers.** Nodes sit in horizontal rank rows by dependency depth: rank 0 (entry points nothing depends on) at the top, deeper ranks below. Forward edges point downward across ranks, or run horizontal within a single rank row when a dependency compresses to the same depth as its dependent (e.g. a shallow sibling dependency) — route cycles separately.

Show the direction of dependency explicitly. Route a cycle back around the outside of the stack and label it. Count incoming edges where fan-in matters.

**Example.** Both billing and reporting depend on the ledger. A single shared ledger node reveals their common dependency.

**Check.** Verify edge direction, fan-in and cycles. Preserve shared nodes.

[Original example · TypeScript monorepo dependency graph · Dependency](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-dependency.html)
