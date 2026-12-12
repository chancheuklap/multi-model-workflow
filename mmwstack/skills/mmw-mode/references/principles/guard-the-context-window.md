# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Isolate large payloads.** Read a short excerpt when it answers the question. Give bulk reading to a subagent under the active playbook or skill. Return the finding and its source to the parent agent.
- **Size phases and cap scope.** Limit files per phase, set turn budgets, account for mechanism costs.
- **Externalize durable state.** Persist multi-step progress in git, progress files, or structured test state across resets, and pin core goals and invariants outside compacted history so lossy compaction cannot drop constraints.
