# Recover interrupted delivery

A confirmed merge survives an interrupted issue update. The coordinator resumes delivery from that merge, records the missing Result, checks monitoring, and releases eligible downstream work.

## Sub-features

- `resume-result` restores the missing Result and closes the ticket.
- `resume-watch` observes the original merge's workflow outcome.
- `release-dependent` advances the affected queue after delivery is confirmed.

## How to get to it (user POV)

- Resume Autopilot-full from the interrupted coordinator's preserved grant, publication and landing record.
- Repeat the authorized `land` command for that PR and verdict using the [recovery route](../../../../mmwstack/skills/mmw-mode/references/autopilot-actions.md#land-and-recover).

## Driving it with the Autopilot CLI

Preconditions: [Launch and Doctor](../SKILL.md#launch) pass. The fixture has an open delivery ticket, a dependent, an unrelated ticket, and a successful simulated workflow. Its next issue closure loses the update after Git has recorded the merge.

- **Deliver and interrupt.** Run the [Mac or Codex Cloud journey](../SKILL.md#launch). The driver advances the queue, submits the notice change, and publishes the independent verdict before the coordinator invokes `land`. The first landing attempt leaves the Git merge present, the ticket open and the Result absent.
- **Resume the delivery.** The driver repeats the same emitted `land` with the original publication and grant. It reads back the same PR merge and verdict, the closed ticket with its Result, the workflow for that commit, and the newly eligible dependent. Recovery uses the existing merge and publication.
- **Confirm the final result.** In `delivery.json`, compare the original requirement to the merged settings, both Git parents to the authorized target tip and accepted head, and the saved Result to the original publication and confirmed commit. Read the workflow observation and use `actions.jsonl` for the operations behind each saved fact.

## Gotchas

- A merge receipt alone leaves the ticket and watch outcome unconfirmed. Check the target ref, saved ticket and workflow observation.
- The fixture injects the interrupted issue update and supplies the workflow result. Establish real GitHub and native recovery behavior from an authorized native run.
