---
name: to-tickets
description: "Open, update, draft, or split GitHub work issues and execution tickets with direct blockers."
---

# To Tickets

## Open

Follow a supplied PR to its ticket. Read the issue and comments. Reuse the team's work issue for the same outcome, including retries. Link separate reports and leave the reporter's issue intact.

If none exists, use the [issue template](#issue-template). Start with the known problem and evidence or [draft an execution ticket](#draft-an-execution-ticket) directly for an agreed assignment.

## Issue template

Title the issue by the behavior, question or result. Use the applicable headings without annotations. Keep the original report and evidence across transitions. Change only workflow labels, creating missing ones as needed.

| Purpose | Type and body |
| --- | --- |
| Intake or investigation | `mmw:problem` with `## Problem`. Add `needs-triage` only for a pending operator decision. |
| Execution | `mmw:ticket` with the [ticket fields](references/ticket.md). |
| Spec | `mmw:spec` with the [reviewed spec](../to-spec/SKILL.md#publish) and original report in Problem Statement. |
| Wayfinder | [Map or decision ticket](../mmw-mode/references/wayfinder/map-format.md#the-map-body) with its own type and headings. |

Use one type. Specs, maps and decision tickets have no queue label. Include `## Evidence` for linked or quoted observations and `## Findings and decisions` for settled choices, reasons and sources. Keep spec review decisions on the spec.

## Update

Keep material findings, agreed work and outcomes current in the body. Comment on new evidence or decisions and changes of direction. Link key reasoning from the body using links the operator and next agent can open. Keep Wayfinder discussion in comments and the answer in `## Result`. For dedicated research issues follow [research publication and closure](../research/SKILL.md#save-and-hand-over).

When a problem becomes one independently verifiable assignment or its scope changes, [draft on the same issue](#draft-an-execution-ticket). For multiple outcomes use [Split](#split).

Trust confirmed `gh` writes. [Read back](../mmw-mode/references/principles/prove-it-works.md) asynchronous or uncertain writes. Compare native GitHub parents and **Blocked by** edges with the intended relationships before dispatch.

Return `ready-for-agent` tickets when direct blockers clear. Only the main chat writes these sections and closes issues.

- `## Handoff` — Record the PR URL on open. On transfer name the assignee, remaining work, next action, review links and pending decisions. Mark stacks handed to the operator as awaiting merge.
- `## Result` — At close record the actual outcome, proof, PR or artifact link, remaining work or reason for exclusion. Even after automatic closure, record verified merges into the assigned trunk, including project branches and cross-repo work. Close delivered issues that remain open. Link child results and close parents only after all required outcomes and the parent goal are met. For maps use `Destination`, `Decisions so far` or `Out of scope`.

## Draft an execution ticket

Use [the ticket fields and proof requirements](references/ticket.md). Unless the operator specifies another path, draft at `/tmp/mmw/tickets/<repo>-<slug>.md` or under `/tmp/mmw/tickets/<repo>-<slug>/` for a batch.

From this skill directory check each draft with its intended final labels (comma-separated), including conversions and scope edits. Fix every error.

```sh
node ../mmw-mode/scripts/check-output.mjs --kind ticket --labels "$labels" "$draft"
```

After all drafts pass, run [Ticket review](../ambiguity-scan/SKILL.md) once on the whole batch. Scan a standalone ticket only on explicit request. Resolve findings against the originals. For draft-only requests, return the draft without publishing. Otherwise publish approved scope directly. Get approval for new scope and reuse the scan.

## Acceptance criteria

Bind each promised outcome to [observable proof](references/ticket.md#acceptance-criteria), including any approved prototype.

## Split

[Split the agreed scope](references/split.md). Only on execution authorization, hand open `ready-for-agent` tickets with completed direct blockers to the execution playbook. Open one linked PR per code ticket. Human and read-only assignments record results on the issue.
