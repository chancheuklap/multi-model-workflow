# Boundary Discipline

Validate, parse, narrow types, and handle errors where untyped external data crosses a system boundary (CLI args, config files, env vars, JSON payloads, RPC, DB rows, external APIs, network). Catch an error where the code can recover or translate it for the caller. Otherwise let it propagate. Inside, trust the parsed domain types with no re-validation, no redundant nil checks, and no unverified casts. Keep transport and framework types out of the public surface. Where framework calls or external effects obscure business rules, business logic lives in pure functions with no framework dependencies. The shell that calls them is thin.

Before adding another check, identify what crossed a trust boundary or invalidated the earlier guarantee.
