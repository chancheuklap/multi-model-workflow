# Test judgment

Read [principle-test-behavior-not-implementation](../../mmw-mode/references/principles/test-behavior-not-implementation.md) in full and apply it to every test you write or keep.

- Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- Reuse existing proof that catches the same regression. Add coverage for a distinct risk.
- Do not change tests merely to match a wrong implementation.
- Do not weaken existing assertions unless the expected behavior has genuinely changed and the reason is clear.
- External-API and RPC boundary fixtures must preserve real wire types and sibling fields (including string-encoded numbers and status flags rather than pre-coerced native scalars), pairing exact positive value assertions with negative fail-closed tests for missing, null, or out-of-range boundary fields rather than count-only or non-empty checks.
