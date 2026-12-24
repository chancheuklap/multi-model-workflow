# ADR 0014: Separate work assignments from native agents

- **Status:** Accepted design. Activation requires paired verification and operator approval.
- **Date:** 2026-12-24
- **Decision:** [Home Repo #501](https://github.com/chancheuklap/cheuk-home-repo/issues/501)

## Context

Codex App and agy share workflow responsibilities but use different model inventories and native launch mechanisms. Full ticket delivery needs one branch owner who can return for bounded repairs. Scoped coding needs a worker who hands its result back to the parent. Independent reviews need fresh context and project read-only access, and different reviews can require different models.

## Decision

The invoking workflow chooses the assignment. [Host dispatch](../../mmwstack/skills/host-dispatch/SKILL.md) resolves the model, native agent, fixed instructions and lifecycle. The Home Repo owns model entries, generated registrations and project access checks. The `PR owner` and `coder` assignments have separate responsibilities. Codex uses the native worker for scoped coding and Arena candidates. Five read-only assignments share the native reader with individual model choices. New independent assignments start with no parent turns.

Codex App queues work when native capacity is full. [Decision #1957](https://github.com/chancheuklap/multi-model-workflow/issues/1957) supersedes the operator pause for unavailable models or effort. Apply [Not run](../../mmwstack/skills/host-dispatch/SKILL.md#not-run) to all such assignments so independent work can continue without substituting models. Use existing dispatch records without requiring a second log. agy retains its own model choices and fallback. An assignment-generation check protects fresh agy launches from mixing skills and adapters with different meanings for `coder`. Retained work keeps the assignment it started with.

GitHub duties stay in the invoking workflows. The coordinator maintains issues and merges within the grant. The PR owner writes its branch and manages its PR. The independent verifier posts the verdict. The Comment Sicko invoker checks the final diff and owns the commit.

## Consequences

Activate the workflow and Home Repo model and registration changes together. Keep capacity, direct steering, and native write attribution open until the paired candidate produces live evidence on the App surfaces listed in [Plan #502](https://github.com/chancheuklap/cheuk-home-repo/issues/502).
