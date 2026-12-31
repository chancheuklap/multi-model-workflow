# Database Schema

**Best for:** the *physical* schema — real tables, real SQL types, real constraints, real indexes, and foreign keys that connect one column to another column. It's the DDL made legible: migrations, review of a real database, and anything where the column type or the `ON DELETE` behavior is the point.

Give each physical table a header and one row per column with SQL type, keys and nullability. Each FK edge starts at the **vertical centre of its source column row** and ends at the **vertical centre of the referenced column row**, routed with orthogonal rounded elbows. Label each edge with its referential action. Separate endpoints that share the same row.

**Example.** Connect orders.customer_id to customers.id at row level. Distinguish the foreign key from a unique constraint.

**Check.** Trace every foreign key to the exact target column and verify the types and constraints.

[Original example · Commerce schema · database schema](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-db-schema.html)
