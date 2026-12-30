### Pause safely

**You own an explicit safe pause at an atomic boundary.** A request to keep going leaves work active. Compaction retains the current disposition.

1. Freeze admissions and relay the pause through each responsible parent. The coordinator marks each affected open issue `execution-paused`, removing `ready-for-agent`, `ready-for-human` or `needs-triage` in the same edit.
2. Each current writer finishes or backs out of its atomic step and preserves its own worktree. The writer saves uncommitted edits in a local `wip:` commit and records any known breakage in the commit body. Push only to an already pushed, authorized branch. Preserve the current PR state. If a writer cannot confirm its checkpoint or shutdown, retain its claim and record the outstanding operations.
3. Reconcile outstanding writes and collect each descendant's checkpoint. Keep safely paused sessions. For shutdown, use native close after work is preserved. Cancel execution wakes and confirm the dispositions of affected descendants and wakes.
4. Record a dated checkpoint outside chat with the grant, decisions and corrections, ticket and PR links, branch and exact base and head revisions, worktree and saved evidence, pending operations, retained assignment identities, spent reviews, outstanding watches, blockers and next action. State what reached durable storage. For a cold handoff use the ticket's Handoff or link a retrievable resume note. An environment transfer requires an explicit grant and a checkpoint the receiving agent can read.
5. Use [Session pickup](session-pickup.md) before restarting writes or transferring ownership.

**Reply:** durable checkpoint paths, saved commits, working-tree status, unresolved writers or operations and first action on resume.
