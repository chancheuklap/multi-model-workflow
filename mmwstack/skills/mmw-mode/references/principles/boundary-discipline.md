# Boundary Discipline

When designing an interface or deciding whether to keep a repeated check, identify where its guarantees are established.

Validate, parse, and narrow untyped external data where it crosses a system boundary (CLI args, config files, env vars, JSON payloads, RPC, DB rows, external APIs, network). Catch an error where the code can recover or translate it for the caller. Otherwise let it propagate. Trust parsed domain types while the guarantee holds. A change in authority, elapsed time, or a configuration or data version can invalidate a previous guarantee. Recheck at the point that relies on it, and enforce business invariants when state changes.

Keep transport and framework types out of the domain interface. Keep business rules independent of external effects. Where framework calls or external effects obscure a business rule, isolate the rule in a pure function behind a thin shell.
