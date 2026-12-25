# Plan review

Follow the [Reviewer contract](../SKILL.md#reviewer-contract) for the complete plan.

## Compliance

Read the [Multi-phase plan playbook](../../mmw-mode/playbooks/multi-phase-plan.md) and [plan template](../../mmw-mode/references/multi-phase-plan/template.md). Apply the [formal verification plan requirements](../../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract) when relevant. A passing structural check still leaves the content of each section to review.

## Substance

- **Coverage.** Trace every agreed outcome to evidence that it already works or to the phase that delivers it. Does a preparatory phase have a downstream consumer? Flag outcomes with preparation alone, work outside the agreed scope and conflicts between the spec and later prototype decisions.
- **Execution.** Walk the phases in order with only the results available at each point. Can the assignee start, make the specified changes and prove the result without guessing an interface, choosing between unresolved approaches or waiting for a later phase? Check the handoff between phases and the operator's review gates.
- **Proof.** Match each change to what the user will observe and the check that would fail if that outcome were missing. Can a verifier follow the setup and produce the promised evidence on every affected surface? For example, a recording of a click in one app cannot establish that the change appeared in a second app. Flag checks that hide an unverified result behind a passing test or an incomparable performance measurement.
