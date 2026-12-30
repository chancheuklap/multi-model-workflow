# Test judgment

When an assertion depends on a private call, intermediate state, or error text, use [principle-test-behavior-not-implementation](../../mmw-mode/references/principles/test-behavior-not-implementation.md) to decide whether the assertion observes an agreed contract.

Choose a public interface where the test can distinguish the expected result from the failure. Use the interface the spec or ticket names when that interface is itself part of the contract. Prefer existing test seams. The fewer test seams across the codebase, the better, provided each failure remains distinguishable. Among those that can distinguish the failure, use the highest practical test seam. A supported read through another interface, such as a query against an external service, can establish an effect that the action's response cannot.

When a plausible failure can produce an apparent success signal, apply [principle-name-the-silent-failure](../../mmw-mode/references/principles/name-the-silent-failure.md).

- Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- **Mock drift**: a boundary mock returns, raises or writes something the real dependency never would, so the test passes against behavior that doesn't exist. Take the mock's behavior from an independent source of truth too: a recorded response, the dependency's docs or types, a contract test.
- Reuse existing proof that catches the same regression. Add coverage for a distinct risk.
- Do not change tests merely to match a wrong implementation.
- Do not weaken existing assertions unless the expected behavior has genuinely changed and the reason is clear.
- External-API and RPC boundary fixtures must preserve real wire types and sibling fields (including string-encoded numbers and status flags rather than pre-coerced native scalars), pairing exact positive value assertions with negative fail-closed tests for missing, null, or out-of-range boundary fields rather than count-only or non-empty checks.
