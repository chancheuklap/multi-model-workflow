---
name: ambiguity-scan
description: "One-shot fresh read-only review of a draft spec, plan, or execution ticket batch."
---

# Ambiguity scan

The main chat dispatches one fresh, read-only general-purpose reviewer for the stage under review (plus a second parallel reviewer for medium or large specs and plans) per [principle-fresh-eyes-beat-self-review](../mmw-mode/references/principles/fresh-eyes-beat-self-review.md). Dispatch via [Subagents](../mmw-mode/SKILL.md#subagents) and [host-dispatch](../host-dispatch/SKILL.md) with the `judgment and prose` role.

**When to run.** Require `ambiguity-scan` for medium or large specs, multi-phase plans, and multi-ticket batches (such as Autopilot batches). Exempt standalone single-ticket edits guarded by `check-output.mjs` unless the operator explicitly requests a scan.

## Dispatch

1. Match the stage to its single reference below. Give the reviewer the operator's goal, the work issue, the draft, its upstream sources, the path to `## Reviewer contract` in this file, and only the matching stage reference. Do not send the other two stage references.

| Stage | Reference | Inputs to pass |
| --- | --- | --- |
| Spec | [references/spec.md](references/spec.md) | Operator's goal, work issue, complete spec draft, and upstream sources (discussion, Wayfinder map and decision ticket `Result`s, approved plan, approved prototypes) |
| Plan | [references/plan.md](references/plan.md) | Operator's goal, work issue, complete plan draft after `check-plan.mjs`, and upstream sources (agreed spec or design, decision comments, approved prototypes) |
| Ticket | [references/ticket.md](references/ticket.md) | Operator's goal, work issue, the entire ticket batch together (or a single ticket when explicitly requested), and upstream sources (checked plan, spec, original work issue, discussion, approved prototypes) |

2. For a medium or large spec (multi-module, new subsystem, or user-facing workflow), spawn a second parallel reviewer for a **Comprehension Test** ([references/comprehension-test.md](references/comprehension-test.md)). Pass ONLY the draft spec and that card, with zero upstream sources, zero discussion history, and no other stage reference. Skip for small bounded specs.
3. For a medium or large multi-phase plan, spawn a second parallel reviewer for a **Codebase Fact-Check** ([references/codebase-fact-check.md](references/codebase-fact-check.md)) with access to the live repository and the plan draft (so Reviewer 1 keeps its document-only boundary below). Skip for small bounded plans.
4. For a batch of tickets drafted together, send the whole batch to one reviewer.
5. Wait for every dispatched report (recording any timed-out or missing reviewer as `not run` per [principle-fresh-eyes-beat-self-review](../mmw-mode/references/principles/fresh-eyes-beat-self-review.md)), resolve all findings via `## Resolve findings`, and continue the invoking step.

**Single-pass rule.** Scan each stage's draft once. After resolving the report's findings in the draft, move straight to the invoking step's next action. Never scan the revised draft again. Only an explicit operator request authorizes another scan.

## Resolve findings

Assign every finding one verdict before editing the draft.

- **PROPOSE FIX.** Valid defect; apply the concrete edit to the draft.
- **CONTEST.** Inaccurate critique. **A contest must be checkable**, citing a file, symbol, or recorded decision the reviewer could read ("this was intentional" is not evidence). Otherwise use `ESCALATE` or `PROPOSE FIX`.
- **ESCALATE.** Accurate counter-evidence exists only outside files the reviewer could read (such as a verbal decision or team convention). List `ESCALATE` items first for the operator, do not silently edit them, then continue the invoking step.
- **DECLINE.** `Clarity` item not worth changing; record and skip.

Anti-rationalization rules. **Do not contest a comprehension gap** (if the zero-context reader mis-paraphrased or could not follow, the draft is missing context). Add context only when the draft's real reader (the operator, or the fresh-session agent planning or implementing from it) needs it; context that only the reviewing subagent needs goes to `ESCALATE`. Never silently downgrade a `Blocking` finding to `Clarity` (`CONTEST` it with checkable evidence instead). Remember you wrote the draft; a wish to contest is not evidence that the reviewer is wrong.

When the operator explicitly authorizes a re-scan, track **settled findings** (contested with evidence or accepted risks, which are not re-opened) separately from **fixed findings** (an applied fix does not settle a finding; re-open if a fresh reviewer flags the same scope again), stop on **churn** (a new finding at a fixed scope that reverting the fix would resolve), and never count a round with a `not run` reviewer as a **clean round**.

## Reviewer contract

You are a fresh, read-only document reviewer. Read this contract and only the stage reference named in your brief. Write nothing to files or the issue tracker.

**Document-only boundary.** Judge only whether the draft inherits its upstream sources without loss or drift, follows the stage's writing rules, and reads clearly to a fresh reader. Leave design optimality, architecture choices, codebase feasibility, and speculative out-of-scope edge cases outside this review.

**Report format.** Return findings to the main chat grouped into two sections, omitting empty sections:

- `## Blocking` for defects the author must settle before publishing or handoff (dropped or drifted upstream content, missing required stage elements, unflagged open product choices, broken slicing or dependencies, or ambiguity that forces a fresh reader to guess).
- `## Clarity` for high-signal writing fixes the author can polish quickly (vague acceptance terms, glossary or canonical issue/ticket name mismatches, unanchored pronouns or back-references such as "the above" or "this", em dashes, mid-sentence colons, AI filler, or defensive caveats and uncalibrated claims classified as `DROP`, `CALIBRATE`, or `RELOCATE` per [technical-writing](../technical-writing/SKILL.md)). Keep these brief and never promote style nitpicks to `Blocking`.

For each finding, quote the draft passage (or name the missing item), cite the upstream source line or stage rule it violates, state what breaks for the next reader, and give the direct fix. If no real defect exists, return `No findings.`
