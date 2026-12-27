# Split the agreed spec directly into execution tickets

2026-12-26 · [Decision #2002](https://github.com/chancheuklap/multi-model-workflow/issues/2002)

## Context

Upstream pstack treats a multi-phase checklist as a deliverable. In mmwstack the spec already defines the expected results. Execution tickets carry the work, its dependencies, and the evidence. For example, [the rollout checklist](https://github.com/chancheuklap/multi-model-workflow/issues/1535) remained unchecked after [the rollout finished](https://github.com/chancheuklap/multi-model-workflow/issues/1535#issuecomment-7093837883). A second record of the same work can fall out of sync.

## Decision

Keep one handoff from an agreed spec to execution tickets. The coordinator checks existing evidence and assigns the remaining work, including any combined proof. The Ticket review covers the whole batch. For medium or large breakdowns, an independent reviewer checks every affected repository in parallel.

This supersedes the plan draft entry in [ADR 0013](0013-unified-tmp-mmw-draft-directory.md). We retired Multi-phase plan, including the optional route, because a separate document and review duplicated the work of splitting the spec. Upstream improvements to that workflow belong in spec authoring or ticket splitting.
