# Guard the Context Window

When inputs are large or a long session risks context loss, reduce what must stay in view. Context overflow can discard evidence or constraints needed for the next decision.

**Pattern:**
- **Isolate large payloads.** Read a short excerpt when it answers the question. Narrow the inputs and bound each result. Filter generated files and summarize logs when the question allows it. When the active playbook or skill permits delegation, delegate remaining bulk reading across many files or large logs. Give each reader a bounded scope. Return findings, source locations and uncertainties to the parent. Keep the original evidence available for follow-up.
- **Size phases and cap scope.** Limit files per phase and account for mechanism costs. Read in sections when full coverage is required.
- **Externalize durable state.** If context loss could erase the goal, constraints, verified progress, or next action, use an existing ticket, Git history, or check record to keep those facts available. Reference reliable records and add only what is missing.
