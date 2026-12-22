# Spec stage review

You are reviewing a draft spec produced by [to-spec](../../to-spec/SKILL.md) before publication or handoff. Follow [Reviewer contract](../SKILL.md#reviewer-contract), then check the draft against its upstream sources across the three areas below.

## 1. Upstream inheritance and drift

- **Original problem and evidence.** `Problem Statement` preserves the user's original report and evidence without silently narrowing or reframing the problem.
- **Settled decisions.** Every settled decision from the discussion, Wayfinder `Decisions so far` and decision ticket `Result`s, linked approved plan, and `approved prototype` appears intact without silent alteration.
- **Scope exclusions.** Explicit `Out of Scope` items from the discussion or Wayfinder map stay excluded and do not reappear inside `User Stories` or `Implementation Decisions`.
- **Decision ownership.** Any open product or operator choice left unsettled by the sources stays flagged as open instead of being presented as settled. Engineering choices the author made while drafting carry the marker `"this spec's decision"`.
- **Alternatives Considered.** When upstream sources ruled out viable options, `Alternatives Considered` preserves each rejection with its technical reason.

## 2. Spec process and contract

- **Two-layer structure and non-thinning contract.** Above `---`, the draft opens with an Owner Decision Brief of at most 25 non-empty lines containing a one-sentence goal, a compact flow diagram (with an adjacent legend matching rendered marks whenever multiple marks need decoding), a Scope and Boundary table (`In scope | Out of scope | Hard limits`), and every unsettled product choice prefixed with `❓`. Below `---`, the draft preserves full unthinned depth across `Problem Statement`, `Solution`, `User Stories`, `Implementation Decisions`, `Testing Decisions`, and `Out of Scope` (plus `Alternatives Considered` and `Further Notes` when applicable), never summarizing away engineering detail for human readability and never promising or requiring an auto-generated HTML page to restate the spec. `Problem Statement` and `Solution` describe the problem and solution from the user's perspective.
- **User stories and expected results.** `User Stories` cover every agreed outcome in `As an <actor>, I want <feature>, so that <benefit>` form. Whenever a story states a user-observable outcome, that `expected result` stands as its own standalone sentence that a plan, execution ticket, or verification script can copy unchanged.
- **Decision-level implementation notes.** `Implementation Decisions` name modules, interfaces, schemas, API contracts, and architectural decisions without volatile file paths or raw code snippets. An inline snippet is valid only when trimmed to decision-rich parts (such as a state machine, schema, or type shape) and explicitly noted as coming from a prototype.
- **Observable testing decisions.** `Testing Decisions` specify conditions, expected results, tested modules, prior art, and any `intended change to a promise` on `covered code` rather than generic test placeholders.
- **Verification boundary.** The spec obeys the [formal verification spec contract](../../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract) and does not claim to create or edit verification skills, `features/` maps, models, or harnesses.

## 3. Document clarity

- **Self-explanatory prose.** Apply [principle-self-explanatory](../../mmw-mode/references/principles/self-explanatory.md) with concrete observable outcomes instead of vague adjectives.
