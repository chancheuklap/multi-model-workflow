# Recover interrupted delivery

A confirmed merge survives an interrupted issue update. The coordinator resumes delivery from that merge, records the missing Result, checks monitoring, and releases eligible downstream work.

## Sub-features

- `resume-result` restores the missing Result and closes the ticket.
- `hold-paused` stops receipt and landing of a linked PR while its issue is paused.
- `resume-watch` observes the original merge's workflow outcome.
- `release-dependent` advances the affected queue after delivery is confirmed.

## How to get to it (user POV)

- Resume Autopilot-full from the interrupted coordinator's preserved grant, publication and landing record.
- Read the actual PR with `status <pr-url> --ticket <ticket-url>` in the original environment. Confirm the real merge and outstanding Result without any issue, PR, launch or watch write. Resolve uncertain native work and confirm the current grant.
- Repeat the authorized `land` command for that PR and verdict using the [recovery route](../../../../mmwstack/skills/mmw-mode/playbooks/autopilot-full.md).

## Driving it with the Autopilot CLI

Preconditions: [Launch and Doctor](../SKILL.md#launch) pass. The fixture has an open delivery ticket, a dependent, an unrelated ticket, and a successful simulated workflow. Its next issue closure loses the update after Git has recorded the merge.

- **Hold a linked PR.** Run the [Mac or Codex Cloud journey](../SKILL.md#launch). The driver pauses the issue before `receive` and again before `land` after the independent verifier publishes. Confirm that both commands fail under the current grant and leave the issue, PR and target unchanged.
- **Deliver and interrupt.** Release the pause and run the same emitted `land`. The fixture interrupts the issue update, leaving the Git merge present, the ticket open and the Result absent.
- **Resume the delivery.** The driver repeats the same emitted `land` with the original publication and grant. It reads back the same PR merge and verdict, the closed ticket with its Result and permanent labels, the workflow for that commit, and the newly eligible dependent. A further repeat leaves the confirmed delivery and dependent assignment untouched.
- **Confirm the final result.** In `delivery.json`, compare the original requirement to the merged settings, both Git parents to the authorized target tip and accepted head, and the saved Result to the original publication and confirmed commit. Read the workflow observation and use `actions.jsonl` for the operations behind each saved fact.

## Gotchas

- A merge receipt alone leaves the ticket and watch outcome unconfirmed. Check the target ref, saved ticket and workflow observation.
- The fixture injects the interrupted issue update and supplies the workflow result. Establish real GitHub and native recovery behavior from an authorized native run.
