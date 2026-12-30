# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Isolate large payloads.** Read a short excerpt when it answers the question. Narrow the inputs and bound each result. Filter generated files and summarize logs when the question allows it. When the active playbook or skill permits delegation, delegate remaining bulk reading across many files or large logs. Give each reader a bounded scope. Return findings, source locations and uncertainties to the parent. Keep the original evidence available for follow-up.
- **Size phases and cap scope.** Limit files per phase and account for mechanism costs. Read in sections when full coverage is required.
- **Externalize durable state.** Before a handoff or reset, persist verified progress and the next action in the existing ticket, git, or structured test state, and pin core goals and invariants outside compacted history so lossy compaction cannot drop constraints.
