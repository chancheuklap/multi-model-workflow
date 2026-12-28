# Minimize Reader Load

Reader load is the work a reader must do to understand code. It has two independent axes: layers to trace between the question and the answer, and hidden or mutable state to hold in their head. Guard both.

- Use the [deletion test](../../../codebase-dic/SKILL.md#principles) on pass-through layers. A single caller alone does not tell you what complexity the layer hides. Extract a helper only for composition or reuse, to hide a genuinely complex boundary, or to name a real concept that makes the caller clearer.
- Shrink state scope: returns over mutations, locals over fields, fields over module state, module state over globals. Derive instead of sync.
- Name an invariant once at the boundary, not in every consumer.

Ask whether a new reader can quickly tell where a value comes from and what can change it. If either is hard to trace, cut layers or shrink the state.
