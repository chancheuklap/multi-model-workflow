# Execution ticket

Respect local ADRs, the [approved baseline](../../mmw-mode/references/principles/baseline-is-the-contract.md) and [technical writing](../../technical-writing/SKILL.md). Name the outcome in the title. Publish as `mmw:ticket` with `ready-for-agent` for agent work, `ready-for-human` for a human action or `needs-triage` for a pending operator decision.

## Problem

Preserve the original observation or request and supporting evidence. For a child, identify its share of the parent outcome.

## Agreed work

Describe the end-to-end behavior, approach and scope boundaries or the human action. Include the applicable story, shared constraints, dependencies, engineering decisions and proof obligations. Link the relevant spec decisions when the parent link alone is insufficient.

Avoid implementation paths and snippets that go stale. If a prototype fragment expresses a decision more precisely, include just that fragment and identify its origin.

## Acceptance criteria

Write one `- [ ]` action and observable result per check. Copy the spec's expected sentence verbatim when available. Link approved prototypes and state when to pause for operator decisions.

- For each affected surface, specify setup, check, pass condition and saved evidence. Use the project's `verify-<app>` or [verify-this](../../verify-this/SKILL.md) if none matches. Name screenshots and video for interactions.
- For user-facing changes with `verify-<app>/features/`, name the feature file. Only when both file and expected sentence exist, require the implementer to add a drive script under `verify-<app>/`, record the command under `Driving it with <harness>`, run it and commit both with the code.
- For performance, specify the metric, trunk baseline measured first, interleaved probe and failure threshold.
- For `covered code` or guarded state, apply the [formal verification ticket contract](../../mmw-mode/references/formal-verify-contract.md#spec-and-ticket-contract).
- For [silent failures](../../mmw-mode/references/principles/name-the-silent-failure.md), name the observation that distinguishes success from failure.

## Relationships

Attach each child directly to its GitHub parent. Omit the parent for standalone work. If including `## Parent`, use its title and link. Set native **Blocked by** edges only for results needed before starting. Name each prerequisite result when its link is unclear.
