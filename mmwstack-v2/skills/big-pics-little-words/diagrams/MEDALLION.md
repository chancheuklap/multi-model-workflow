# Medallion

**Best for:** documenting a multi-tier data-storage layout where each tier is a distinct *quality / access level* of the same dataset — typically raw landing zone, anonymised, staging/cleaned, aggregated business indicators, and cold archive. Used when the reader needs to see at a glance *what each bucket contains*, *who writes it*, *with what tool and format*, and *how data is promoted between tiers*.

Prefer **Process** if the subject is a workflow with role lanes. Prefer **High-Level** if the subject is the cluster architecture rather than the storage tier organisation.

**Z-order:** promotion arcs draw **before** any tier card rect, so the cards layer on top and any arc overshoot is masked inside the cards.

Place storage tiers in quality order. Draw promotion arcs above the strip, labeled with the transformation. Show the access condition of each tier.

**Example.** Restricted raw records become anonymized rows before aggregation. Only the aggregate is broadly visible.

**Check.** Trace the same data across levels. Check each promotion and permission independently.

[Original example · E-commerce analytics · Medallion](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-medallion.html)
