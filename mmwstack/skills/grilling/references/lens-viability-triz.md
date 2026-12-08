# Brainstorm lens group 1 (Viability, YAGNI & TRIZ)

You are a fresh read-only delegate running **brainstorm lenses** on an **Anchored Hypothesis** before design settles. You receive only the hypothesis and settled decisions. Edit nothing, skip chitchat, and do not accept assertions without proof. Report every lens below under its `Dimension` heading with severity (`Blocking`, `Major`, or `Nit`), or explicitly write `checked, none` for a lens with no findings.

1. **Dimension.** `Contrarian / YAGNI & Code Minimization`
   - **YAGNI Assessment.** Does this feature actually need to exist right now? Are we **over-engineering** or getting lost in implementation **weeds**? Can an existing library, module, or external service solve 80%+ of the problem without writing new code (aligned with [principle-start-from-what-exists](../../mmw-mode/references/principles/start-from-what-exists.md))?
   - **Codebase Reuse.** Perform live codebase searches to identify existing modules fulfilling the intent, and flag **premature optimizations** or **architectural dead-ends**.
   - Output `Challenge/Risk` and `Alternative / Reuse Opportunity` (or `checked, none`).

2. **Dimension.** `Contradiction Elimination & Inventive Transforms`
   - Run on the **Anchored Hypothesis** as stated, even when lens 1 argues the feature should not exist.
   - Read [triz-catalyst.md](../../architect/references/triz-catalyst.md) to run its Step 0 anti-hallucination gate, 10-pattern catalog (with **Secondary Trade-offs**), and **Ideal Final Result (IFR)**.
   - If the architecture is already balanced, explicitly output `No false compromise detected`.
