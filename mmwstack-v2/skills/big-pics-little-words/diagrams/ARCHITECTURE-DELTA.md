# Architecture delta

**Best for:** explaining a system migration, service extraction, infrastructure redesign, or integration change through two synchronized topology snapshots. Show which components and relationships survive, appear, disappear, change their properties, move, or reconnect.

- **Three panels, one reading order: Before · Changes · After.** Both topology panels use the same width, height, and internal grid pitch. The center panel is a short change ledger, not a third topology. Name the two snapshots with meaningful versions or dates.
- **Keep the mental map stable.** Start by copying the Before coordinates into After. Move a retained component only when its movement is part of the story and receives a `MOVED` entry. Do not independently run a layout algorithm on each panel.

Color is secondary. Every change is readable from text plus a shape or line treatment; unchanged objects remain quiet context. Use the page’s theme tokens and reserve the accent for the editorial focus, rather than assigning five status colors.

| State | Meaning | Non-color treatment |
|---|---|---|
| `unchanged` | Same identity, semantics, position, and endpoints | Plain solid outline; no ledger entry |
| `added` / **ADDED** | Present only in After | `+` badge or plus-shaped marker; solid outline |
| `removed` / **REMOVED** | Present only in Before | `−` badge and dashed outline/path |
| `changed` / **CHANGED** | Retained object whose semantic signature differs | `Δ` badge or inset rule, plus an explicit old → new ledger description |
| `moved` / **MOVED** | Retained component whose local x or y differs | Direction/position marker and a ledger entry naming the relocation |
| `rewired` / **REWIRED** | Retained relationship whose ordered source/target IDs differ | Distinct dash treatment or endpoint marker, with old → new endpoints written in the ledger |

**Example.** Keep the client and database fixed. Insert a queue and show the changed write path in both snapshots and the change list.

**Check.** Reconcile each change with the two topologies. Each retained object has the same identity on both sides.

[Original example · Order fulfilment · Architecture delta](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-architecture-delta.html)
