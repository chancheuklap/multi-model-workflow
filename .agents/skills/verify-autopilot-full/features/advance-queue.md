# Advance an authorized queue

The coordinator admits each eligible ticket once, identifies missing prerequisites and keeps independent work available.

## Sub-features

- `admit-eligible` returns an assignment for each eligible ticket when capacity allows.
- `hold-paused` keeps a paused ticket out of the queue even when it still carries `ready-for-agent`.
- `name-prerequisite` identifies why a waiting ticket cannot start.
- `advance-dependent` considers affected dependents when their verified delivery prerequisite settles.

## How to get to it (user POV)

- Ask the coordinator to run Autopilot-full on the authorized tickets.
- Resume on an owner completion, confirmed delivery or host capacity event using only the affected scope.

## Driving it with the Autopilot CLI and native host

Preconditions: Use two ready tickets and one ticket blocked by the first. Supply the assigned target and capacity for both owners and the required completion path.

- **Hold a paused ticket.** In the [delivery driver](../delivery.mjs), add `execution-paused` to the first ticket while the fixture retains `ready-for-agent`. Confirm that `next` creates no assignment or Handoff. Release the pause under the same authorization and admit the first ticket.
- **Advance available work.** Run `node "$autopilot" next "$first" "$dependent" "$unrelated" "$first" --base "$target" --slots "$slots" --authorize` from the coordinator's [active command surface](../../../../mmwstack/skills/mmw-mode/playbooks/autopilot-full.md). Expect each eligible ticket once and the dependent paired with its missing prerequisite. Match each reservation to its ticket. With two free slots and no active task able to finish, expect one reserved writer, a capacity wait for the other and the dependent paired with its missing prerequisite. Resume on a slot event.
- **Inspect a prerequisite.** Run `node "<mmw-mode-dir>/scripts/query-ticket-frontier.mjs" <ticket-url> --base <target>` without write authority. Check the specific blocking ticket and reason. A named workflow requires its own successful deployment receipt, including after recovery. A generic PASS cannot release that dependency.
- **Finish a prerequisite.** Use the emitted `land` with `--queue "$authorized_parent"` or `--next "$dependent"`. After verifying Result, closure and required watch, confirm the dependent is offered once. The [delivery driver](../delivery.mjs) exercises this from queue admission through recovered landing.
- **Observe native admission.** On an authorized native run, compare the CLI's planned assignments with the host's actual starts, capacity and releases. Each live owner has its own workspace and branch. Record any wait and the host event that makes work available again.

## Gotchas

- The coordinator can pass enough slots for two owners only when a completion path remains available. The fixture starts with three slots and advances the downstream owner with two.
- A launch receipt reserves an assignment. The native start is a separate observation.
