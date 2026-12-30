# UI Prototype

Render the prototype in the running app. Use the number of designs chosen by the calling playbook. When comparing designs, put them on one route with a floating switcher, so the user can pick one or combine parts.

## Two sub-shapes: default to sub-shape A

A UI prototype is easiest to judge against the real app (header, sidebar, data, density), because an empty route hides layout and density problems:

- **Sub-shape A: existing page (default).** Render the prototype on the existing route gated by `?variant=`, keeping data fetching, params, and auth intact. This also covers a new section, card, or step that naturally lives inside an existing page.
- **Sub-shape B: new throwaway route (last resort).** Use only when the surface genuinely has no existing page to live inside (e.g. a new top-level surface). Follow the project's routing convention and include `prototype` in the path or filename.

## Process

### 1. Build the design or designs

Draft each variant. Hold each one to:

- The page's purpose and the data it has access to.
- The project's component library / styling system (TailwindCSS, shadcn, MUI, plain CSS, whatever).
- A clear exported component name, e.g. `VariantA`, `VariantB`, `VariantC`.

If two alternatives differ mostly in styling, change the layout or main interaction so each tests a distinct approach.

### 2. Wire the route

For a single design, give it a direct entry URL. For alternatives, use one switcher component on the route. Adapt this example to the framework and the actual variants:

```tsx
// pseudo-code, adapt to the project's framework
const variant = searchParams.get('variant') ?? 'A';
return (
  <>
    {variant === 'A' && <VariantA {...data} />}
    {variant === 'B' && <VariantB {...data} />}
    {variant === 'C' && <VariantC {...data} />}
    <PrototypeSwitcher variants={['A','B','C']} current={variant} />
  </>
);
```

For sub-shape A (existing page): keep all the existing data fetching above the switcher; only the rendered subtree changes per variant.

For sub-shape B (new page): the throwaway route (e.g. `/prototype/<name>`) mounts the same switcher.

### 3. Build the floating switcher for alternatives

A small fixed-position bar at the bottom-centre of the screen with three pieces:

- **Left arrow**: cycles to the previous variant (wraps around).
- **Variant label**: shows the current variant key and, if the variant exports a name, that name too. e.g. `B (Sidebar layout)`.
- **Right arrow**: cycles forward (wraps around).

Behaviour:

- Clicking an arrow updates the URL search param (use the framework's router, e.g. `router.replace` on Next, `navigate` on React Router, etc) so the variant is shareable and reload-stable.
- Keyboard: `←` and `→` arrow keys also cycle. Don't intercept arrow keys when an `<input>`, `<textarea>`, or `[contenteditable]` is focused.
- Visually distinct from the page (e.g. high-contrast pill, subtle shadow) so it's obviously not part of the design being evaluated.
- Gate the prototype and its switcher out of production builds using the framework's environment check, so a stray merge cannot expose them.

Put the switcher in a single shared component so both sub-shapes can reuse it. Locate it wherever shared UI lives in the project. Return the route, the URL for each design, and the switch controls to the calling playbook.

## When implementation is authorized

The agent holding the execution ticket rebuilds the chosen parts cleanly for production:

- **Sub-shape A**: fold the winner into the existing page; drop the losing variants and the switcher from main.
- **Sub-shape B**: promote the winning design to a real route; drop the throwaway route and the switcher from main.

## Anti-patterns

- **Sharing too much code between variants.** A shared `<Header>` is fine; a shared `<Layout>` defeats the point. Each variant should be free to throw out the layout.
- **Wiring variants to real mutations.** Read-only prototypes are fine. If a variant needs to mutate, point it at a stub: the question is "what should this look like", not "does the backend work".
