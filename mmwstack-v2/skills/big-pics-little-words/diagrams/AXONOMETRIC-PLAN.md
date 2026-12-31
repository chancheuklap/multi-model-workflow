# Axonometric plan

**Best for:** one floor or one site seen from above at an angle, with what stands on it. An office floor with its rooms and furniture, a campus with its buildings and roads, a warehouse with its zones, a store layout. Use it when the reader needs to see rooms or buildings in relation to each other and how they are used, in a single view.

## Projection

The same 2:1 dimetric projection as the exploded axonometric, from one function:

```python
def iso(x, y, z, ox, oy):
    """Model point to SVG point. (ox, oy) is where model (0, 0, 0) lands."""
    return ox + x - y, oy + (x + y) / 2 - z
```

- **Plate:** One floor slab (6 units) or one site (8 units, small corner radius). Everything stands on it, and nothing extends past its edge.
- **Walls:** 6 units thick and cut at desk height, about 22 units, so no wall hides a room. Doors are gaps in a wall. Walls meet without overlapping: run one wall through a junction and stop the other at its face.

Place rooms and objects in one shared coordinate system on a common floor. Match walls and openings to the source plan.

**Example.** Place workstations on one side of a partition and show the shared doorway into a meeting room.

**Check.** Check the floor footprint, occlusion and labels against the source. Mark schematic dimensions as illustrative.

[Original example · Level 3 office · Where the team actually sits](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-axonometric-plan.html)
