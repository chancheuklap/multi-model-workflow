---
name: to-tickets
description: "Open, update, draft, or split GitHub work issues and execution tickets with direct blockers."
---

# To Tickets

Use **Open** for a new repository task or to publish a checked plan, **Update** as work progresses, and **Split** to turn a checked plan or agreed spec into execution tickets. All three use the [issue template](#issue-template).

## Open

1. If given only an open PR, follow its execution ticket link. Read the supplied or linked issue and comments, and reuse the team's existing work issue for the requested outcome (including follow-ups and retries). Link separate source issues from it and leave the reporter's issue intact.
2. If no work issue exists, open one with what is known now (a problem can start with title, type label, `Problem`, and available evidence). For an already-agreed delivery assignment, draft and open the reviewed `mmw:ticket` directly.
3. To publish a checked plan, open or update its `mmw:plan` issue under its parent spec using the `Plan` field (publishing the reviewed spec first, or calling [to-spec](../to-spec/SKILL.md) if unwritten). Read back the GraphQL sub-issue parent link, then return the plan issue URL.

## Update

Update the issue body whenever findings, agreed work, or outcomes materially change. On a Wayfinder decision ticket, keep discussion in comments and write the answer under `Result`. For durable [research](../research/SKILL.md) reports stored on a dedicated research issue, keep reports `<= 60,000` characters in the issue body, split longer reports into `research-part` comments edited in place and indexed from the body, and close the research issue on completion. On other issues, comment for new evidence, decisions, or direction changes, linking the comment from the body when it holds key reasoning. Use links the next agent and the operator can open. When work changes hands, record who took which assignment and what remained.

When a standalone problem becomes one independently verifiable deliverable (or its execution scope changes), draft an execution ticket on that same issue, preserving original report and evidence, and publish it as `mmw:ticket` once approved. For multiple deliverables, use [Split](#split).

Change only workflow labels (creating missing ones on first use). Rely on confirmed `gh` command output for routine issue, body, comment, and label writes; read back asynchronous or unconfirmed mutations (GraphQL sub-issue and **Blocked by** edges) per [principle-prove-it-works](../mmw-mode/references/principles/prove-it-works.md). The main chat is the single writer for `Handoff`, `Result`, and closure. Record the PR URL in `Handoff` as soon as it opens, return `ready-for-agent` tickets when direct blockers clear, write `Result` and close on verified merge into assigned trunk whenever GitHub did not auto-close (including `project/<slug>` and cross-repo tickets), record operator-handed stacks as awaiting merge, and close a parent when its requested outcome and required child outcomes complete.

## Draft an execution ticket

Omit decorative Mermaid diagrams from execution tickets. Respect local ADRs and apply [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md), [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md), and [technical-writing](../technical-writing/SKILL.md).

Avoid specific implementation file paths or code snippets: they go stale fast. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

Draft single execution tickets to `/tmp/mmw/tickets/<repo>-<slug>.md` and multi-ticket batches under `/tmp/mmw/tickets/<repo>-<slug>/` (unless the operator names a path). Run `node ../mmw-mode/scripts/check-output.mjs --kind ticket <ticket.md>` (resolved relative to this skill directory) and fix every reported line. For a multi-ticket batch, draft every ticket first, run [ambiguity-scan](../ambiguity-scan/SKILL.md) at the **Ticket** stage once on the set together, and resolve open points against source, repository, and approved decisions. Exempt standalone single tickets from `ambiguity-scan` unless explicitly requested and rely on `check-output.mjs`. Publish already-approved scope directly; for new scope, get the operator's approval first and reuse any scan.

## Issue template

Include every **Must have** field; include **Optional** sections only when their condition holds, and publish clean headings without annotations.

<issue-template>

**Title (GitHub field). Must have.** Affected behavior, question to answer, or outcome delivered.

**Labels (GitHub field). Must have.** Keep one type label: `mmw:problem` (intake and investigation), `mmw:spec`, `mmw:plan`, `mmw:ticket` (execution), `mmw:map`, or one Wayfinder decision label (`wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, `wayfinder:task`). Carry at most one queue label: `ready-for-agent` (agent work) or `ready-for-human` (human action) on `mmw:ticket` only, or `needs-triage` on `mmw:problem` or `mmw:ticket` awaiting the operator's decision.

## Problem

**Must have.** What the user observed, wants, or needs answered (preserve the original report on scope transitions; on child tickets, name the parent slice resolved; on spec or plan issues, the opening problem or summary serves this field). Use `Question` for a decision ticket, and the five [Wayfinder map headings](../mmw-mode/references/wayfinder/map-format.md#the-map-body) for a map (`Destination` states the outcome).

## Evidence

**Optional.** Reproduction, trace, measurement, or prototype observations with links or quotes. Preserve across transitions.

## Findings and decisions

**Optional.** Settled findings or decisions, why they hold, and their source. Keep spec-review decisions with the spec.

## Spec

**Must have for a spec issue; optional otherwise.** On a spec issue, publish the reviewed [to-spec](../to-spec/SKILL.md) draft under its own headings in place of `Spec` and `Problem` (carrying the original report into Problem Statement). Elsewhere, link relevant user stories or decisions unless the parent link suffices.

## Agreed work

**Must have for an execution ticket; optional otherwise.** End-to-end behavior from the user's perspective, agreed approach, and scope boundaries (or the required human action).

## Plan

**Must have for a plan issue or a ticket split from a plan; optional otherwise.** On a plan issue, publish the full checked plan under its own headings. On a split ticket, link the plan issue and name its phase or outcomes. A standalone ticket can give its short agreed sequence here.

## Acceptance criteria

**Must have for an execution ticket; optional otherwise.** Checkboxes for each observable result and how to prove it:

- [ ] <Action or check and its expected result.>

When changing a user-facing surface in a repo with `verify-<app>/features/`, name the feature-file path, copy any user story's expected-result sentence unchanged, and link approved prototypes. This step does not write the script. When both feature file and expected-result sentence are present, instruct the writer to add a drive script in `verify-<app>/`, record its command in the feature file's `Driving it with <harness>` section, run it, and commit both with the code; omit the script instruction when either is missing.

When touching `covered code` or guarded state, follow the [formal verification ticket contract](../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract).

Apply [principle-name-the-silent-failure](../mmw-mode/references/principles/name-the-silent-failure.md) whenever errors fail **silently** (money terminal states, crash recovery, installed-base contracts, security defaults), naming the observation that distinguishes success from failure.

## Parent

**Must have for a child issue; omit for standalone work.** Set GitHub's native sub-issue parent (when written in body, include parent title and reference).

## Blocked by

**Optional.** Set GitHub's native **Blocked by** edge for each direct blocker whose result this work needs before starting, naming the prerequisite result if the link alone is unclear.

## Handoff

**Must have once a code ticket has a PR; optional otherwise.** Record the PR URL on open, active assignee and next action on handoff, relevant review links, or any pending operator decision.

## Result

**Must have at close; optional while open.** State what actually landed or was verified (with PR URL and proof, artifact link, or answered question), what remains, or why a decision ticket fell out of scope. Parent issues link child ticket outcomes; maps record results in `Destination`, `Decisions so far`, or `Out of scope`.

</issue-template>

## Split

Read [Split a spec or plan](references/split.md). Start at **From a checked plan**, **From a spec**, or **Publish**. The operator authorizes execution; the execution playbook assigns tickets and opens one linked PR per code ticket.
