---
name: to-tickets
description: "Open, update, draft, or split GitHub work issues and execution tickets with direct blockers."
---

# To Tickets

Use **Open** for a new repository task, **Update** as work progresses, and **Split** to turn an agreed spec into execution tickets. All three use the [issue template](#issue-template). For draft-only requests, return drafts without writing to GitHub.

## Open

1. If given only an open PR, follow its execution ticket link. Read the supplied or linked issue and comments, and reuse the team's existing work issue for the requested outcome (including follow-ups and retries). Link separate source issues from it and leave the reporter's issue intact.
2. If no work issue exists, open one with what is known now (a problem can start with title, type label, `Problem`, and available evidence). For an already-agreed delivery assignment, [draft](#draft-an-execution-ticket) and open the reviewed `mmw:ticket` directly.

## Issue template

Name the affected behavior, decision topic or result in the issue title. Keep the original question in the body. Include optional sections only when applicable. Publish clean headings without annotations. Keep the original report and evidence across transitions. At creation, add only the exact workflow labels specified for that purpose. Preserve repository labels.

| Purpose | Type and body |
| --- | --- |
| Intake or investigation | `mmw:problem` with the original observation, request or question under `## Problem`. Add `needs-triage` only for a pending operator decision. |
| Execution | `mmw:ticket` with the [ticket fields](references/ticket.md). |
| Spec | `mmw:spec` with the [reviewed spec](../to-spec/SKILL.md#publish) and original report in Problem Statement. |
| Wayfinder | [Map](../mmw-mode/references/wayfinder/map-format.md#the-map-body) (`mmw:map`) or [decision ticket](../mmw-mode/references/wayfinder/map-format.md#decision-tickets-and-frontier-query) (`wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling` or `wayfinder:task`, with `## Question`). |

Start with one type label. Specs, maps and decision tickets have no queue label. Include `## Evidence` for linked or quoted reproductions, traces, measurements or prototype observations and `## Findings and decisions` for settled choices, reasons and sources. Keep spec review decisions on the spec.

## Update

Update the issue body whenever findings, agreed work, or outcomes materially change. Comment on new evidence or decisions and changes of direction. Link key comments from the body. Use links the next agent and the operator can open. Keep Wayfinder discussion in comments and the answer in `## Result`. For dedicated research issues follow [research publication and closure](../research/SKILL.md#save-and-hand-over).

When a problem becomes one independently verifiable assignment or its scope changes, [draft on the same issue](#draft-an-execution-ticket). For multiple outcomes use [Split](#split).

Rely on confirmed `gh` output for routine issue, body, comment and label writes. [Read back](../mmw-mode/references/principles/prove-it-works.md) asynchronous or unconfirmed mutations. On publication, compare native sub-issue parents and **Blocked by** edges with the intended relationships.

Only the main chat writes `Handoff`, `Result` and closes issues.

- `## Handoff` — Record the PR URL as soon as it opens. On transfer name the assignee, remaining work, next action, review links and pending decisions. Mark stacks handed to the operator as awaiting merge.
- `## Result` — At close record the actual outcome, proof, PR or artifact link, remaining work or reason for exclusion. For code, record the verified merge into the assigned trunk (including `project/<slug>` and cross-repo tickets) even after automatic closure. Close delivered issues still open. Link child results and close parents only after all required outcomes and the parent goal are met. For maps use `Destination`, `Decisions so far` or `Out of scope`.

## Draft an execution ticket

Use [the ticket fields and proof requirements](references/ticket.md). Unless the operator specifies another path, draft at `/tmp/mmw/tickets/<repo>-<slug>.md` or under `/tmp/mmw/tickets/<repo>-<slug>/` for a batch.

From this skill directory check each draft with its intended final labels (comma-separated), including conversions and scope edits. Fix every error.

```sh
node ../mmw-mode/scripts/check-output.mjs --kind ticket --labels "$labels" "$draft"
```

For a multi-ticket batch, draft and check every ticket first, run [ambiguity-scan](../ambiguity-scan/SKILL.md) at the **Ticket** stage once on the set together, and resolve open points against source, repository, and approved decisions. For a standalone ticket, rely on the automatic check unless the operator requests a scan. Publish already-approved scope directly unless asked for drafts only. Get operator approval for new scope first and reuse any scan.

## Acceptance criteria

Bind each promised outcome to [observable proof](references/ticket.md#acceptance-criteria), including any approved prototype.

## Split

[Split the agreed scope](references/split.md). On operator authorization, pass the `ready-for-agent` tickets on the **ticket frontier** (all direct blockers complete) to the execution playbook, which opens one linked [pull request](../mmw-mode/playbooks/opening-a-pr.md) per code ticket (human actions and read-only tasks record results on the issue without a PR).
