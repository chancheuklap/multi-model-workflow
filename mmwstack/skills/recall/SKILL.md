---
name: recall
description: "Rebuild recent chat, live state, and shared records into a current-state brief. Use to resume work, 'recall my work', or 'catch me up'."
---

# Recall

**Before you start or resume work, you rebuild the user's recent working context and hand back a tight capsule of where things stand now and what to do next.**

Keep it tight and on-topic. Read only what the in-scope threads need, then stop.

Your context lives in two records. Your own chat history holds what you did and decided. The shared record holds everything that happened around the same code under other names: the symptoms users keep reporting, the fixes that shipped and got reverted, the errors still firing in prod. That second record lives in source control, the issue tracker, chat and issue channels, long-form docs, and error tracking. A feature with a long bug tail keeps most of its story there, so don't reconstruct it from your transcripts alone.

Search the conversation history available for the workspace in scope. When sessions start from a shared workspace across repositories, filter that history by the topic or repository in scope. If it is unavailable, name the gap and use the shared record and live state.

1. Classify, then route. One specific prior chat to resume is the `session-pickup` playbook, not this. A human-readable summary of your work is a different task. Recall loads working context across recent chats before you act. If the user already gave you a full state capsule (paths, branch, the change), use it and skip the mining.
2. Lock the scope before searching. Pin the window ("recent" is a real range, default the last 7 days), the topic if named, and the workspace (default the active one. Never read another project's transcripts without being asked). State the scope back. Never quietly turn "all" into "recent N".
3. Fan out across your chat history. Spawn parallel subagents, each taking a slice of the corpus. Dispatch via [host-dispatch](../host-dispatch/SKILL.md) with the `reader` role. Tell every subagent to order candidates by last activity rather than the chat ID, search the topic first and then read only the matching chats and only their relevant regions, and skip the current chat plus obvious noise (subagent, eval, and test chats). Each returns the same schema, one block per chat: topic, the user's goal, decisions, open threads, struggles and corrections, and artifacts (PRs, tickets, branches), each citing the chat ID. For one or two chats, skip the fan-out and search directly. Keep raw transcripts in the subagents and return only findings to the main thread per [principle-guard-the-context-window](../mmw-mode/references/principles/guard-the-context-window.md).

   When a finding depends on partial or conflicting records, apply [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md). Flag actions supported only by an agent's self-report. Include both instructions in each reader brief.
4. Sweep the shared record whenever the topic names a feature, file, subsystem, area, or bug. This is the default, not a judgment call, and "my work on X" does not exempt it. Alongside the chat-history search, read each relevant source using git and `gh` for source control and the connected tool for other sources. Look for the current state, what was tried and didn't hold, and what users still report. Null results are findings. Skip a source you cannot read and say so. Fold the findings into the brief. Skip this step only for pure activity recall with no named target ("what did I do this week"), where your own history and live state are the entire answer.
5. Verify against live state. Take the PRs, branches, and tickets that the mining and the sweep surfaced and check them in the repository, its forge, and the issue tracker. When the answer hinges on what an agent actually did (the tools it ran, files it read, errors it hit), read the full transcript, not just a trimmed local copy.
6. Write the brief to the contract below. Group by thread. Stay on the named topic.

## Output contract

Lead with the capsule, then the thread status, then the problems, then the next move. Deeper detail goes below or gets cut.

- **Capsule.** At most 5 bullets. What this work is and where it stands overall.
- **Threads.** One line each, prefixed with exactly one status tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, or `[planned, not started]`. A thread with no tag is not done yet, so tag it.
- **Problems.** At most 5, the recurring ones. Include the symptoms users keep reporting and any fix that shipped and was reverted, so the next attempt starts where the last one failed.
- **Next move.** The single most useful next action, concrete.

An adjacent feature or ticket stays out unless it blocks this one. When the capsule and thread lines outgrow a screen, cut detail before you cut threads. Apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md), cite chat findings by chat ID and shared-record findings by their source (PR #, ticket ID, chat permalink, error-tracker issue), and sanitize private context before any public output.

**Reply:** the brief, to the contract above.
