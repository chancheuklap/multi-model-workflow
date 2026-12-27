# Understand the code before changing it

Editing code you don't understand is how subtle regressions ship, and that's as true for the agent as for you. Agents usually fail in one of two ways. They misread what you want, or they don't have the context to do the work right. [What goes in a prompt](./02-mmw-mode.md#what-goes-in-a-prompt) handles the first. This page handles the second.

mmwstack gives you three ways in. The [Investigation playbook](../../skills/mmw-mode/playbooks/investigation.md) (backed by [research](../../skills/research/SKILL.md)) answers read-only questions about current behavior, git and PR history, and option tradeoffs. [teach](../../skills/teach/SKILL.md) helps you learn a skill across sessions. [recall](../../skills/recall/SKILL.md) rebuilds your own recent context on a topic. Each one also makes the agent explain itself in words you can check. That's how you supervise an agent that may know the code better than you do.

![A detective studies a machine blueprint with a magnifying glass while robots fetch case files; the evidence board behind her links clues across code mechanics and git history.](./images/understanding.jpg)

## Start with a read-only investigation

When the cause is unclear, ask for findings, not a fix:

```text
/mmw-mode investigate why background jobs time out every few hours. give me what we know, what data you used, and your best hypotheses. don't change any code yet.
```

"don't change any code yet" routes this to the [Investigation playbook](../../skills/mmw-mode/playbooks/investigation.md). For mechanics, it traces the code; for motivation or regression history, it reads commits, PR discussions, issues, and ADRs rather than guessing from code; for a choice between options, it returns a recommendation with a tradeoffs table. Broad or multi-angle questions route through [research](../../skills/research/SKILL.md). Asking "what data you used" makes the agent separate its evidence from its guesses. When the findings point at a fix, start the fix as a new task.

## Trace behavior and history with [research](../../skills/research/SKILL.md)

```text
/research how do we dedupe notifications, and why was the retry limit set to five?
```

Ask the question you actually have. For narrow one- or two-file lookups, [research](../../skills/research/SKILL.md) answers directly; for broad subsystems, history, or external docs, it fans out read-only `reader` subagents and synthesizes a cited answer (or saves a durable report on a closed GitHub issue when you want a lasting reference). For history questions, it cites what authors wrote, marks inferences as inferences, and states what the record does not answer.

## Learn a skill with [teach](../../skills/teach/SKILL.md)

```text
/teach me how to decide when a failed request is safe to retry. I need to prevent duplicate orders.
```

Give the tutor a goal you can use in practice. Each short HTML lesson teaches one thing that helps you reach that goal. Return to the same workspace to build on what you learned.

## Rebuild your own context with [recall](../../skills/recall/SKILL.md)

```text
/recall catch me up on the export work from last week
```

[recall](../../skills/recall/SKILL.md) mines your own recent chats plus the shared record (issues, prior fixes, errors still firing) and hands back a brief on where things stand and what's next. Your old chats hold context that a fresh agent lacks, so start new work on an old topic by loading it first, then hand over the new input:

```text
/recall my work on the virtualized list from yesterday, then read this bug report.
```

If you want to resume one specific chat, that's the Session pickup playbook below, not [recall](../../skills/recall/SKILL.md).

## Take over prior work with Session pickup

When another agent (or you, last week) left a branch mid-flight:

```text
/mmw-mode take over this branch. read the decision log, figure out what's done, and continue from there. don't redo finished work.
```

The [Session pickup playbook](../../skills/mmw-mode/playbooks/session-pickup.md) treats the prior trail as authoritative. It reconstructs the branch state and decisions, names the resume point, and verifies inherited claims against the original goal instead of re-deriving everything from scratch.

**Pitfall:** don't skip this page's tools because "the agent will read the code anyway." An agent that starts editing without a traced model tends to fix the symptom at the first plausible spot. A read-only investigation first is cheaper than the second bug.

Next: [Design the change](./04-design.md).
