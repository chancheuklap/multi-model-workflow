# Run work while you sleep

This is the payoff for everything before it. A checkable finish condition lets an agent prove progress while you are away. Use an isolated workspace in the task's execution environment and keep evidence you can inspect when you return.

![She waves goodnight from the door while robots keep the factory running, one updating a DECISION LOG wall board under a BUILD LOOP ACTIVE sign.](./images/overnight.jpg)

## Earn the trust before the loop

A loop you don't trust just produces unchecked work faster, and the mess compounds with every iteration. Before you leave one running, check that it has earned it:

- You've done the task once by hand, or watched an agent do it, so you know what good looks like.
- The agent has the tools and signals you'd use yourself: the verification skill, the profiler, the logs.
- Every stage proves its work and can stop the line when the work misses the bar.
- You've read a few transcripts and turned the repeated failures into tools, skills, or checks.

Make the loop autonomous only after all four hold. Until then, run it while you watch.

## The overnight contract

A good handoff has the goal, the finish condition, permissions, and an escape hatch. It doesn't need to be long:

```text
/mmw-mode im going to bed. migrate every caller to the new parser in a fresh worktree off <base>.
done means zero old callers, all parser fixtures pass, old api deleted.
keep a decision log. don't ask me before committing.
keep checking until done. if you're truly stuck after a few hours, stop and write up why.
```

Walk through what each line buys you:

- "im going to bed" is a session override. The agent stops asking and keeps going.
- "done means..." turns the goal into checks every iteration can run.
- "fresh worktree off `<base>`" keeps the run from colliding with anything else you have open.
- "don't ask me before committing" pre-answers the permission the agent would otherwise block on.
- For unattended loops, arrange a wake-up (event watch or timed heartbeat) before waiting; if the run must continue with your computer offline, start the coordinator in a cloud workspace and arrange a cloud wake-up.
- The escape hatch lets it stop at a genuine dead end and write up why, which beats eight hours of creative goal reinterpretation.

For work across several PRs, [to-tickets](../../skills/to-tickets/SKILL.md#split) splits the agreed spec into execution tickets. Authorize [Autopilot-full](../../skills/mmw-mode/playbooks/autopilot-full.md) to run the queue.

To suspend a run, explicitly ask the agent to pause. The [Pause safely playbook](../../skills/mmw-mode/playbooks/pause-safely.md) finishes or backs out of the current step, commits a work-in-progress checkpoint, and writes a resume note. On authorized resumption, a fresh chat picks the work up from that note through the [Session pickup playbook](../../skills/mmw-mode/playbooks/session-pickup.md), checking it against the live issue, PR, and assignments. Saying "keep going" never triggers a pause.

## What the loop does all night

```mermaid
flowchart TD
    A[Check the finish condition] --> B[Make the smallest justified change]
    B --> C[Verify against the real artifact]
    C --> D{Progress?}
    D -->|Yes| E[Commit]
    D -->|No| F[Discard]
    E --> A
    F --> A
```

One change, one check, every iteration. Changes that didn't help get discarded, not left to ride. A plateau means pivot, not stop, and the finish condition never quietly relaxes to declare victory.

## The morning catch-up

When you're back, run [ketchup](../../skills/ketchup/SKILL.md) in the chat that ran the work. It reads only, and tells you in plain words what changed since your last message, with the screenshots, commits, PRs, and small diagrams the work produced. Then it lists each call waiting on you, such as a merge, an approval, or a choice between options, with its pick, the evidence, and the risk, so you can decide from the reply alone.

## When the night holds a queue, not a task

The contract above drives one task to one finish condition. Some nights hold more, a queue of independent changes or a whole program.

[Autopilot-full](../../skills/mmw-mode/playbooks/autopilot-full.md) assigns each eligible code ticket to one PR owner. For source changes, Comment Sicko cleans comments once before the owner submits. The coordinator dispatches one independent verifier. If the verifier finds problems, the same owner fixes them together and hands the corrected PR directly to the coordinator for merge preparation. For a multi-PR spec, the coordinator lands authorized child PRs on `project/<slug>`, records and closes each delivered ticket, and follows its required checks and deployments. Independent tickets can proceed while a deployment is pending. Tickets that require that deployment wait for it to succeed.

When the required child results are complete, [Shipping](../../skills/mmw-mode/playbooks/shipping.md) reviews the combined changes, handles upkeep, and waits for your approval of the checked summary PR before merging to the integration branch. If you explicitly use Autopilot-full to assign a single standalone ticket, Shipping can use the independent evidence from that assignment to deliver the PR.

```text
/mmw-mode full autopilot on this queue. each item is independent. i want them merged by morning.
```

When old and new forms must coexist, [to-tickets](../../skills/to-tickets/references/split.md#vertical-slices) separates expansion, migration batches, and removal. Each batch depends on the new form being available. Batches that can only pass checks together share one execution ticket and are verified together. Removal waits for the last migration.

## Run many projects in parallel

Give each project a persistent coordinator conversation. The coordinator doesn't write code. A local coordinator keeps its workers on the user's computer and needs that computer online. For a run that must outlast the laptop going offline, start the coordinator and its workers in the cloud. The coordinator and its wake-up must stay online too. Start the coordinator with [mmw-mode](../../skills/mmw-mode/SKILL.md). [host-dispatch](../../skills/host-dispatch/SKILL.md) supplies each delegate’s role instructions.

A few habits help:

- Give each body of work its own coordinator, such as a feature, a migration, a perf push, or a tech-debt cleanup. Several can run side by side.
- Keep related chats, including finished ones, in the project's shared context so each agent can read them.
- Ask for a spec backed by data. Use prototypes to resolve open questions.

One prompt can carry a whole project, from research through execution:

```text
/mmw-mode refactor this repo so its architecture is more agent friendly. use /correct and /architect on past commits and review comments to find the mistakes agents make most here. use /recall for context from past chats. answer open questions with prototypes instead of asking me. come back with a spec backed by real data. once i approve it, split it into execution tickets and run them with autopilot-full on project/arch-cleanup.
```

## Let loops start themselves

Every loop above still waits for you to start it. A scheduled or event-driven automation removes that step. Software maintenance splits into stages that suit this well: triage a report, reproduce it, fix it, verify the fix. Two rules keep such a line trustworthy:

- Every stage can stop the line. Triage can decide the report is expected behavior, repro can fail to reproduce it, and the fixer can judge the change too risky. Each of those outcomes is useful, because it keeps bad work from reaching the next stage, where it costs more to undo.
- Every stage hands over evidence. Repro attaches screenshots and video of the broken state, and the fix attaches before-and-after proof. A human can then check that the agent fixed the right thing before reading a line of code.

**Pitfall:** a duration is not a finish condition. "work on this for 4 hours" gives the agent nothing to check, and you'll wake up to four hours of motion instead of a result. Give the agent a predicate that can pass or fail.

Next: [Steer with principle names](./08-principles.md).
