# Model the Domain

When designing persistent state or a cross-module contract, or when repeated shape assumptions scatter conditionals, name the domain's valid states and encode them in the data structure. The right structure makes invalid states unrepresentable and deletes branches.

Reach for a state machine instead of scattered booleans or phase checks, a typed model instead of loose parameters, a map, registry, or discriminated union instead of branching spread across files, a reducer instead of ad hoc mutations, and an index, queue, or normalized collection where the access pattern calls for it.

Distinguish IDs and units that must not be interchanged. Make handling every variant checkable and derive downstream shapes from the authoritative schema.

Do not force it. Keep boring code when the shape is clear, local, and unlikely to grow, and distrust an abstraction that adds indirection without removing branches or invalid states.

The sign that you skipped this is a feature that grows an if/else chain by one more branch, or a second boolean that must stay in sync with the first.
