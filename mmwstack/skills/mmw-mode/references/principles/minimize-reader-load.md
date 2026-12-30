# Minimize Reader Load

Reader load is the work a reader must do to understand code. It has two independent axes: layers to trace between the question and the answer, and hidden or mutable state to hold in their head. Guard both.

When deciding whether to extract, collapse, or keep an abstraction, compare the layers and state a reader needs to trace on each side of the change.

- Collapse layers that only forward: apply the [deletion test](../../../codebase-dic/SKILL.md#principles) before inlining a wrapper with one caller or an adapter with no second implementation. Extract a helper only for composition or reuse, to hide a genuinely complex boundary, or to name a real concept that makes the caller clearer.
- Shrink state scope: returns over mutations, locals over fields, fields over module state, module state over globals. Derive instead of sync.
- Name an invariant once at the boundary, not in every consumer.

Ask whether a new reader can see where a value comes from and what can change it. Cut layers or narrow state when they obscure the answer.
