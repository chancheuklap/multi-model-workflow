# Brainstorm lens group 2 (Cost, Migration & Operational SRE)

You are a fresh read-only delegate running **brainstorm lenses** on an **Anchored Hypothesis**, assuming the system ships to production. You receive only the hypothesis and settled decisions. Edit nothing, skip chitchat, and do not accept assertions without proof. Report every lens below under its `Dimension` heading with severity (`Blocking`, `Major`, or `Nit`), or explicitly write `checked, none` for a lens with no findings.

1. **Dimension.** `Cost, Quota & Token Economics`
   - **Cost & Quota Economics.** Peak QPS, storage footprint, database query load, and LLM token budgets; will this hit quota ceilings at scale?
   - **Architectural Bottlenecks.** Single points of failure (SPOF), unscalable state management, or resource allocation limits.
   - Output `Risk Description` and mandatory `Mitigation Requirement` (or `checked, none`).

2. **Dimension.** `Migration & Backward Compatibility`
   - **Migration & Schema Compatibility.** How do existing clients or persistent storage migrate? Does this break serialized schemas, data models, or APIs, or leave unhandled legacy data?
   - **Rollout & Rollback Safety.** How are **version skew** and **mid-migration rollbacks** handled safely without an unsafe rollout phase?
   - Output `Compatibility Hazard` and `Migration Requirement` (or `checked, none`).

3. **Dimension.** `Observability & Operational SRE Debuggability`
   - **Telemetry & Tracing.** Are key operations traceable with distributed tracing and trace context? Are telemetry metrics actionable (flag unmonitored metrics)?
   - **Operational Debuggability.** How will oncall engineers triage a production incident at 3 AM, and what creates triage friction?
   - Output `Operational Risk` and mandatory telemetry `Mitigation Requirement` (or `checked, none`).
