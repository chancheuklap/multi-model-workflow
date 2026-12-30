### Perf issue

**You own the measurement story. Plan, review, verify the numbers.** Tie every fix to a measurement, don't read source instead of measuring.

1. Before measuring, use [principle-explain-the-number](../references/principles/explain-the-number.md) to identify the result that would change the decision. Capture a baseline trace using the project's `verify-<app>` for the affected surface, or [verify-this](../../verify-this/SKILL.md) if none matches. Vet the baseline, and each later number, under the new performance measurements branch.
2. Trace the code to ground hypotheses. Don't claim a perf ceiling without running it first.
   Try the performance mantras in order, cheapest first:
   1. Don't do it. Stop work whose result nothing uses rather than cheapening it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.

   When an earlier mantra meets the target, stop.
3. Plan the fix from the trace. Apply [principle-start-from-what-exists](../references/principles/start-from-what-exists.md) when choosing a new mechanism such as a cache or a concurrency strategy. If it crosses a function boundary, [architect](../../architect/SKILL.md) first. Implement single small fixes directly when context is already loaded, or delegate parallel, isolated, or larger changes to a subagent via [host-dispatch](../../host-dispatch/SKILL.md) with the `coder` assignment. When delegating measurement or interpretation, include the workload, baseline and [principle-explain-the-number](../references/principles/explain-the-number.md) in the assignment. Review the diff. Capture a post-fix trace.
   Apply [principle-sequence-verifiable-units](../references/principles/sequence-verifiable-units.md), verifying each attempt before trying the next.
4. Parse and compare the artifacts (JSON to sqlite, diff) per [principle-prove-it-works](../references/principles/prove-it-works.md).
   When the optimization touches `covered code` or guarded state (such as concurrency, locks, retries, or caching), run every matching project `formal verification skill` to confirm each `property` still holds and identify the affected coverage in the delivery evidence. When assigned to update formal verification, satisfy the [formal verification write-side contract](../../maintain-formal-verification-skill/SKILL.md#write-side-contract).
5. Cite the measurement in the PR.
6. Run **Opening a PR** when opening is authorized. For standalone delivery authorized beyond opening the PR, continue in [Shipping](shipping.md).

For sustained improvement against a metric rather than a one-off fix, use the Hillclimb playbook (`playbooks/hillclimb.md`). For pure live or captured-trace diagnosis without a fix, use [Forensics](forensics.md).

**Reply:** baseline and post-fix measurements with run counts, ranges and limiter, delta, artifact path.
