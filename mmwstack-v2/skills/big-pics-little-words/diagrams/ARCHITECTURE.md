# Architecture

**Best for:** system overviews, data-flow diagrams, integration maps, infra topology.

## Layout conventions

- Group components by tier or trust boundary (frontend → backend → data; public → private).
- Primary flow runs left→right or top→down. Pick one and hold it.
- Draw arrows before boxes so z-order puts connections behind components.
- Dashed boundary rectangles mark regions (VPC, security group, trust zone); labels sit on a paper-colored mask over the boundary line.

Use orthogonal connectors between facing ports with room for labels. Label arrows with the action or data crossing each boundary.

**Example.** Browser → public API → private store. Place the access boundary between the API and store.

**Check.** Trace the real request path and every boundary crossing. Keep lines out of unrelated components.

[Original example · Content site · Architecture](https://github.com/cathrynlavery/diagram-design/blob/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design/assets/example-architecture.html)
