# TRIZ Contradiction Catalyst (Lens 7)

Apply **TRIZ (Theory of Inventive Problem Solving)** to uncover **False Compromises** and **Technical Contradictions** (where improving Parameter X degrades Parameter Y, such as "higher throughput requires sacrificing durability" or "extensibility requires complex hierarchies"). Watch for **Unexamined Compromises**, **Tight Architectural Coupling**, and **Unhandled Failure Potential** (error handling treated as passive logging rather than active mitigation or backpressure).

- **Crucial System Boundaries.** **Theoretical invariants** are immutable system bounds, not technical contradictions to be eliminated. Every architectural pattern introduces **Secondary Operational Trade-offs**; you MUST explicitly declare them alongside every recommendation.
- **Step 0 (Verify Contradiction Existence / Anti-Hallucination Gate).** Check whether a genuine technical contradiction exists. If the architecture is already balanced, explicitly output `No false compromise detected` rather than manufacturing speculative transforms.

## Curated Inventive Software Patterns

1. **Segmentation.** Divide monolithic structures into independent, decoupled modules (modular packages, worker pools, sharded data). *Secondary Trade-off.* Coordination overhead, interface boundary serialization.
2. **Extraction / Taking Out.** Separate cross-cutting or interfering concerns (interceptors, sidecars, out-of-process isolation). *Secondary Trade-off.* Inter-process communication latency, additional operational artifacts.
3. **Preliminary Action.** Pre-compute or pre-allocate expensive resources (memoization, cache warming, connection pooling, ahead-of-time compilation). *Secondary Trade-off.* Memory consumption during idle periods, initialization delay.
4. **Beforehand Cushioning.** Prepare fallback mitigations in advance (circuit breakers, stale-while-revalidate caches, bounded fallback queues). *Secondary Trade-off.* Potential data staleness, fallback path maintenance.
5. **Inversion.** Invert control flow or data access (Inversion of Control, reactive streams, event-driven pull vs. push). *Secondary Trade-off.* Execution indirection, harder stack-trace debuggability.
6. **Dynamics.** Adapt system characteristics dynamically based on workload (adaptive batching, autoscaling, dynamic rate limits). *Secondary Trade-off.* System behavior unpredictability under boundary conditions.
7. **Blessing in Disguise.** Convert failure signals or liabilities into beneficial system actions (chaos engineering, backpressure signals, dead-letter re-routing). *Secondary Trade-off.* Increased orchestration logic and queue management.
8. **Intermediary.** Decouple modules using an intermediate coordinator (mediators, event buses, message queues, API gateways). *Secondary Trade-off.* Extra execution hops, single point of failure without redundancy.
9. **Self-Service.** Make modules autonomously self-heal or self-manage (reconciliation loops, watchdogs, self-tuning memory allocators). *Secondary Trade-off.* Complex failure loops if health check logic is flawed.
10. **Cheap Dispensables.** Replace durable stateful instances with cheap, ephemeral modules (stateless workers, ephemeral build containers, immutable runners). *Secondary Trade-off.* Cold start latency, loss of persistent local disk state.

## Workflow & Output

1. **Identify Technical Contradictions.** `Contradiction: Parameter [X] versus Parameter [Y].`
2. **Suggest Inventive Resolution Patterns.** Propose 2 to 3 catalog patterns with explicit **Secondary Operational Trade-offs**.
3. **Formulate the Ideal Final Result (IFR).** Ask "How could this system deliver its core function with minimal added operational overhead?" and describe what the self-sufficient architecture looks like.
- Include `Dimension: Contradiction Elimination & Inventive Transforms` and severity `Blocking | Major | Nit` (or output `No false compromise detected`).
