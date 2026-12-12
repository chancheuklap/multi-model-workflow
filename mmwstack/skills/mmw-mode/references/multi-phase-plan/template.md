# Multi-phase plan template

Copy this skeleton under `docs/` in the coordinator's shared artifact store (unless the operator names a path) and fill every placeholder, keeping all headings and sub-blocks in exact order, one section per phase.

````markdown
# <Program> plan

<Under ten lines. What changes, for whom, the rule enforced, and outcomes in phase order. Link the source spec or agreed design.>

## How to read this

One box is one unit of work. Every box names the evidence that checks it. A nested box is a sub-step of the box above it. Check a box only when its evidence exists, a file, a log line, a screenshot, a test run, or a SHA. The body is a how-to. The appendices explain and record.

Execution follows `<mmw-mode-dir>/playbooks/autopilot-full.md` with the parameters in **Execution setup** below.

Tests alone are not sufficient verification. Check each applicable unit, live, formal, and perf requirement against its evidence.

## Execution setup

- [ ] Target trunk is `project/<slug>` (`git fetch origin && git push origin origin/<integration>:refs/heads/project/<slug>`).
- [ ] Run `<mmw-mode-dir>/playbooks/autopilot-full.md` once the operator gives explicit go.
- [ ] <Operator review gates and handoff point (`Shipping` step 4 project-branch closeout and summary PR into integration branch, pausing for operator go in chat before merge and `watch-merge.mjs`).>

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

<Docs to read before editing.>
````
