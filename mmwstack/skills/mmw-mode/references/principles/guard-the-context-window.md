# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Isolate large payloads.** Read a short excerpt when it answers the question. Delegate bulk reading across many files or large logs to a subagent under the active playbook or skill, returning findings and sources to the parent agent.
- **Size phases and cap scope.** Limit files per phase and account for mechanism costs.
- **Externalize durable state.** Persist multi-step progress in git, progress files, or structured test state across resets, and pin core goals and invariants outside compacted history so lossy compaction cannot drop constraints.
