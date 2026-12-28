# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Isolate large payloads.** Read a short excerpt when it answers the question. Narrow the inputs and bound each result. When the active playbook or skill permits delegation, delegate remaining bulk reading across many files or large logs, returning findings, sources and uncertainties to the parent agent.
- **Size phases and cap scope.** Limit files per phase and account for mechanism costs. Read in sections when full coverage is required.
- **Externalize durable state.** Persist multi-step progress in the existing ticket, git, or structured test state across resets, and pin core goals and invariants outside compacted history so lossy compaction cannot drop constraints.
