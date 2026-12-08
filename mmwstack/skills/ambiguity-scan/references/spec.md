# Spec stage review

You are reviewing a draft spec produced by [to-spec](../../to-spec/SKILL.md) before publication or handoff. Follow [Reviewer contract](../SKILL.md#reviewer-contract), then check the draft against its upstream sources across the three areas below.

## 1. Upstream inheritance and drift

- **Original problem and evidence.** `Problem Statement` preserves the user's original report and evidence without silently narrowing or reframing the problem.
- **Settled decisions.** Every settled decision from the discussion, Wayfinder `Decisions so far` and decision ticket `Result`s, linked approved plan, and `approved prototype` appears intact without silent alteration.
- **Scope exclusions.** Explicit `Out of Scope` items from the discussion or Wayfinder map stay excluded and do not reappear inside `User Stories` or `Implementation Decisions`.
- **Decision ownership.** Any open product or operator choice left unsettled by the sources stays flagged as open instead of being presented as settled. Engineering choices the author made while drafting carry the marker `"this spec's decision"`.
- **Alternatives Considered.** When upstream sources ruled out viable options, `Alternatives Considered` preserves each rejection with its technical reason, and attributes no rejection to a maintainer or teammate without a linked issue, discussion, or PR.

## 2. Spec process and contract

- **Two-layer structure and non-thinning contract.** Above `---`, the draft opens with an Owner Decision Brief of at most 25 non-empty lines containing a one-sentence goal, a compact Mermaid diagram with inline symbol legend, a Scope and Boundary table (`In scope | Out of scope | Hard limits`), and every unsettled product choice prefixed with `❓`. Below `---`, the draft preserves full unthinned depth across `Problem Statement`, `Solution`, `User Stories`, `Implementation Decisions`, `Testing Decisions`, and `Out of Scope` (plus `Alternatives Considered` and `Further Notes` when applicable), never summarizing away engineering detail for human readability and never promising or requiring an auto-generated HTML page to restate the spec. `Problem Statement` and `Solution` describe the problem and solution from the user's perspective.
- **User stories and expected results.** `User Stories` cover every agreed outcome in `As an <actor>, I want <feature>, so that <benefit>` form. Whenever a story states a user-observable outcome, that `expected result` stands as its own standalone sentence that a plan, execution ticket, or verification script can copy unchanged.
- **Decision-level implementation notes (Anti-Weeds / Altitude Control).** Enforce **Anti-Weeds (Altitude Control)** so `Implementation Decisions` stay at modules, interfaces, schemas, API contracts, and data flows, flagging **premature detail** (volatile file paths, raw code snippets, helper functions, or loop variables). An inline snippet is valid only when trimmed to decision-rich parts (such as a state machine, schema, or type shape) and explicitly noted as coming from a prototype.
- **Observable testing decisions.** `Testing Decisions` specify conditions, expected results, tested modules, prior art, and any `intended change to a promise` on `covered code` rather than generic test placeholders.
- **Verification boundary.** The spec obeys the [formal verification spec contract](../../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract) and does not claim to create or edit verification skills, `features/` maps, models, or harnesses.
- **Faulty Assumptions and Unmitigated Risks.** Flag assertions about external system capabilities, data availability, or performance characteristics stated without a cited source, measurement, or prototype (**Faulty Assumptions**), and any failure mode, security implication, or scalability limit named in the spec that lacks a documented mitigation in `Implementation Decisions` or `Further Notes` (**Unmitigated Risks**), without re-litigating settled architectural choices.

## 3. Document clarity

- **Anchored names and glossary.** Each concept uses one consistent name from the project glossary or sources, with no unanchored back-references ("the above option", "this flow").
- **Concrete, unslopped prose.** Observable requirements use concrete terms instead of vague adjectives ("fast", "robust", "properly", "seamlessly"). Sentences stay active, single-thought, and free of em dashes, mid-sentence colons, and AI filler.
