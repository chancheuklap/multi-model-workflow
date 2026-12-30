### Pause safely

**You own an explicit safe pause. Leave a checkpoint a cold-start agent can resume from.** A request to keep going leaves work active. On ordinary context compaction, preserve the checkpoint and the operator's current disposition.

1. Freeze admissions and relay the safe pause through each responsible parent. The coordinator marks each affected open issue `execution-paused`, removing `ready-for-agent`, `ready-for-human` or `needs-triage` in the same edit. Finish or back out of the current atomic step. Gather descendant checkpoints and reconcile outstanding writes. Preserve retained sessions that can stay safely paused. For a shutdown, use native close after preserving their work. Cancel execution wakes and confirm the dispositions of affected descendants and wakes. Keep unresolved writers and pending operations in the checkpoint.
2. Take no irreversible action to pause. No PR and no push unless you already had one out. Push only to an existing authorized branch.
3. Make the work durable. Commit uncommitted edits as one clear `wip:` commit on the current branch so nothing is lost. If the tree is broken, say so in the commit body in one line.
4. Record a dated checkpoint outside chat context. Preserve the grant, operator decisions and corrections, ticket and PR links, branch, base and head revisions, verified evidence, working tree, owner and descendant identities, pending operations, review and Verify opportunities spent, outstanding watches, blockers and next action. Confirm what reached durable storage. For a cold handoff use the existing ticket `Handoff` or link a retrievable resume note. A transfer to another environment requires explicit authorization for the scope and a checkpoint the receiving agent can actually read.
5. On resume, apply [Session pickup](session-pickup.md) before restarting work or transferring write ownership.

**Reply:** where you are in the loop, what's on disk versus still in your head (paths, no diff dumps), the commits you made and whether the tree is clean, and the first action on resume. This is a pause, not a final report.
