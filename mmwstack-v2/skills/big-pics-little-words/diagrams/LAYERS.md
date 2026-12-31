# Layer Stack

**Best for:** OSI model, CSS cascade, context hierarchy, tech stack, abstraction layers, memory hierarchy.

- Horizontal bands stacked vertically. Each layer is a full-width rectangle (same x, same width). 4–6 layers total.

Stack ordered bands, label each level with its responsibility and align related annotations in one column. Use containment for scopes and arrows for messages only when those relations are present.

**Example.** Application over runtime over operating system. Place each dependency directly below the layer it supports.

**Check.** State what vertical order means. Check that each layer represents the same kind of abstraction.

[Original example · AI app stack · Layer hierarchy](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-layers.html)
