# Model the Domain

Encode the domain in a data structure instead of scattering it across conditionals. The right structure makes invalid states unrepresentable and deletes branches.

Reach for a state machine instead of scattered booleans or phase checks, a typed model instead of loose parameters, a map, registry, or discriminated union instead of branching spread across files, a reducer instead of ad hoc mutations, and an index, queue, or normalized collection where the access pattern calls for it.

In typed languages, brand semantic primitives so distinct IDs or units cannot be swapped, exhaust union variants so new cases fail at compile time, and derive downstream types from the authoritative schema instead of maintaining parallel copies. Pair internal types with [principle-boundary-discipline](BOUNDARY-DISCIPLINE.md) so external data is parsed once at the edge. For TypeScript syntax, follow the project’s conventions or the `typescript-best-practices` skill when available.

Do not force it. Keep boring code when the shape is clear, local, and unlikely to grow, and distrust an abstraction that adds indirection without removing branches or invalid states.

The sign that you skipped this is a feature that grows an if/else chain by one more branch, or a second boolean that must stay in sync with the first.
