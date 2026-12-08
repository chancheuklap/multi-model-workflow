### Multi-phase plan

**You own the plan, not the code. The plan is a checklist an owner runs box by box and the operator audits from the evidence.** The plan is the deliverable. Do not implement.

Read the work issue, its agreed spec (or design discussion), and decision comments in full. Pull the goal from Problem Statement and Solution, outcomes from User Stories, and constraints from Implementation Decisions, Testing Decisions, Alternatives Considered, Out of Scope, and Further Notes. Carry forward any prototype that settled a product decision.

1. When the change is one or two files with an obvious approach, skip the plan. Say so. If tickets were also requested, return the agreed scope to [to-tickets](../../to-tickets/SKILL.md). Otherwise stop.
2. Settle open questions by prototype before you write, using the [Prototype playbook](prototype.md) on throwaway branches and recording each branch, SHA, and observed proof in Appendix A. Ask the operator only about a product or preference call no run can settle, with options ([principle-never-block-on-the-human](../references/principles/never-block-on-the-human.md)). If a prototype overturns an agreed decision, settle it on the work issue and update any [published spec](../../to-spec/SKILL.md#publish) before planning from it.
3. Locate relevant files, conventions, test commands, and entry points. Compare each agreed outcome against current code at its test seam, record evidence for behavior already in place, and plan only the remaining gaps.
4. Copy the skeleton below under `docs/` in the coordinator's shared artifact store (unless the operator names a path) and fill every placeholder, keeping all headings and sub-blocks in exact order, one section per phase. Follow **The Zero-Decision Rule** and leave zero design or architectural choices (schemas, API paths, dependencies, error handling) to the implementer. Order phases by prerequisites via [principle-sequence-verifiable-units](../references/principles/sequence-verifiable-units.md) and [principle-subtract-before-you-add](../references/principles/subtract-before-you-add.md), converging on the target architecture across phase boundaries rather than keeping throwaway compatibility layers. Preserve settled spec wording and symbols via [principle-baseline-is-the-contract](../references/principles/baseline-is-the-contract.md) and [principle-anchor-every-reference](../references/principles/anchor-every-reference.md). Name `playbooks/autopilot-full.md` when the run may merge or `playbooks/autopilot-stack.md` when the operator lands PRs.
5. Treat the plan as an **Agent-only** checklist (exempt from human ADHD visual scaffolding; skip `writing-for-agents`). Write under [technical-writing](../../technical-writing/SKILL.md) and [unslop](../../unslop/SKILL.md). Keep the body in how-to mode, put explanation and reference in appendices, state the task or finding in each heading, and avoid long dashes and mid-sentence colons.
6. Run `node <mmw-mode-dir>/scripts/check-plan.mjs <plan.md>` and fix every line it prints ([principle-encode-lessons-in-structure](../references/principles/encode-lessons-in-structure.md)). Verify every in-scope outcome is covered and within spec boundaries, then run [ambiguity-scan](../../ambiguity-scan/SKILL.md) at the **Plan** stage once. If the scan changes the plan, rerun `check-plan.mjs`, not the scan.
7. Hand back. Return the checked file and script output for a draft-only request; otherwise publish the checked plan as a direct sub-issue of its spec via [to-tickets](../../to-tickets/SKILL.md#open), and run [to-tickets](../../to-tickets/SKILL.md#split) if tickets were requested. Post the plan issue URL and script output, then stop until the operator gives explicit go.

**Verification.** Prove each outcome on the real surface ([principle-prove-it-works](../references/principles/prove-it-works.md)) using its test seam, approved prototype, or measurement baseline. Name the scenario, saved artifact, pass predicate, and project `verify-<app>` skill for each affected surface ([verify-this](../../verify-this/SKILL.md) only if none matches; cover both surfaces when an outcome spans two). For `covered code` or guarded state, follow the [formal verification plan contract](../references/formal-verify-contract.md#planning-and-ticket-contract). For performance, name the metric, interleaved probe, trunk baseline measured first, and failing threshold. For interaction changes, name the screenshots and video the operator reviews. Record any uncheckable surface in Appendix C.

````markdown
# <Program> plan

<Under ten lines. What changes, for whom, the rule enforced, and outcomes in phase order. Link the source spec or agreed design.>

## How to read this

One box is one unit of work. Every box names the evidence that checks it. A nested box is a sub-step of the box above it. Check a box only when its evidence exists, a file, a log line, a screenshot, a test run, or a SHA. The body is a how-to. The appendices explain and record.

Execution follows `<mmw-mode-dir>/playbooks/<execution playbook>.md` with the parameters in **Execution setup** below.

Tests alone are not sufficient verification. Check each applicable unit, live, formal, and perf requirement against its evidence.

## Execution setup

- [ ] Target trunk is `project/<slug>` (`git fetch origin && git push origin origin/<integration>:refs/heads/project/<slug>`) for `autopilot-full.md`, or `<integration>` with stacked phase branches for `autopilot-stack.md`.
- [ ] Run `<mmw-mode-dir>/playbooks/<execution playbook>.md` once the operator gives explicit go.
- [ ] <Operator review gates and handoff point (`/code-review project/<slug>` before integration merge, or handing the verified `autopilot-stack.md` stack to the operator once).>

### Boot recipe

Dispatch one fresh, read-only `PR verifier` per `<mmw-mode-dir>/playbooks/shipping.md` step 1 and `<mmw-mode-dir>/references/formal-verify-contract.md`. Isolate ports and runtime data when verifiers share a machine, or run conflicting checks in sequence.

- [ ] Confirm the assigned workspace is clean at `<head SHA>` (or checkout `<head SHA>` in a separate workspace).
- [ ] <Start the backend and surface, and wait for ready.>
- [ ] <Drive input only through the user-facing driver named in Verify. Name read-only diagnostics.>
- [ ] <Run every matching formal verification skill named in Verify at `<head SHA>` per the verifier-side contract.>
- [ ] Save scenario evidence at the location named in the ticket or plan and return openable links or paths.

## Phase 1. <Goal as a verb phrase>

**Depends on.** <Prerequisite result, or None.>

**Files.** Declared scope for this phase. Tag each exact repository-relative path `[Create]`, `[Modify]`, or `[Delete]` (use a directory glob only for generated output whose filenames cannot be known in advance).

- [ ] `[Create | Modify | Delete]` `<exact repo-relative path>` and why.

**Build.**

- [ ] <One change. Name symbol, file, and the user story or outcome it enables (for prep work, what it unlocks).>

**You see.**

- [ ] <One observable result with exact log line or screen state. Copy the user story's expected result sentence unchanged when one exists.>

**Verify.**

- [ ] <Check to run using its test seam, approved prototype, or measurement baseline, plus pass predicate, evidence path, `verify-<app>` skill and driver command, any matching formal check or perf probe, and how to prove a prep prerequisite is ready.>

**Review gate.** <None, or the operator decision required.>

## Close the program

- [ ] Every box above is checked with its evidence.
- [ ] Complete the handoff point named in **Execution setup** and reply with the execution playbook's report.

## Appendix A. Prototype evidence

<Questions answered by prototypes with branch, SHA, and artifact links; questions remaining unproven.>

## Appendix B. Alternatives rejected

<Approaches weighed and why each lost.>

## Appendix C. Risks

<Risks, affected outcomes, what to watch, and any uncheckable surface, bound, or assumption gap.>

## Appendix D. Links and reading list

<Docs to read before editing, plus the `show-me-your-work` trail.>
````

**Reply:** the plan issue URL or draft path, phases with prerequisites and review gates, what prototypes proved and what stays unproven, and the `check-plan.mjs` output.
