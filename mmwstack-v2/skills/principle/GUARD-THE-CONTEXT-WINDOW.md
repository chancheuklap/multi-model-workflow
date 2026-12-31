# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Read in sections** until you cover the requested scope. Filter generated files and summarize logs when the question allows it.
- **Isolate large payloads.** When the active playbook or skill permits delegation, delegate remaining bulk reading across many files or large logs. Give each reader a bounded scope. Return findings, source locations and uncertainties to the parent. Keep the original evidence available for follow-up.
- **Externalize durable state.** Before a handoff or reset, persist verified progress and the next action in the existing ticket, git, or structured test state, and pin core goals and invariants outside compacted history so lossy compaction cannot drop constraints.
