# ER / Data Model

**Best for:** conceptual and logical data models, API resource relationships, domain models — anything where the story is *entities and cardinality*.

- Each entity is a two-section box:
  - **Header**: type tag (`ENTITY`) + entity name in the `node-name` role.
  - **Body**: field list in the `sublabel` role, one per line. PK prefixed with `#`, FK prefixed with `→`.
- Relationships: lines between entities with cardinality at each end:
  - `1`, `N`, `0..1`, `1..*` in the `arrow-label` role, 12px, placed 10–12px from the entity edge.
  - Optional relationship label ("has", "belongs to") centered on the line.
- Group related entities close; lay out so most relationships are straight lines, not tangles.

**Example.** A customer can own zero or many orders. Each order belongs to exactly one customer.

**Check.** Read the relationship in both directions. Check optionality, multiplicity and key references.

[Original example · Content platform · ER model](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-er.html)
