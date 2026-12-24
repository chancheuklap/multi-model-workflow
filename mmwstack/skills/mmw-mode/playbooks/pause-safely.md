### Pause safely

**You own a clean stop. Leave a checkpoint a cold-start agent can resume from.** This is explicit only. On "keep going", "going to bed, keep going", or "don't stop", do not pause.

1. Freeze admissions and tell active descendants to finish the current atomic step or back out of it. Gather their checkpoints and reconcile outstanding writes. Preserve retained sessions that can stay safely paused. For a shutdown, close descendants through [host-dispatch](../../host-dispatch/SKILL.md) after preserving their work. Cancel pending execution wakes and record their disposition.
2. Preserve work on the assigned branch. If needed, commit pending edits as a clear `wip:` checkpoint and label any failing checks. Push only to an existing authorized branch. Open a PR only when the normal delivery workflow resumes.
3. Write a dated resume note. Record the ticket and PR links, branch and base, last verified SHA and evidence, current head and working tree, assignment and outstanding operations, blockers, authorization and first next action. For compaction, save it locally under `/tmp/mmw/resume/`. For a cold handoff, link a reachable note or record the checkpoint in issue `Handoff`. The coordinator owns any Issue updates.
4. On resume, use [Session pickup](session-pickup.md) to reconcile the branch, issue, PR, retained workers and audit state before starting a turn or granting replacement write ownership.

**Reply:** where you are in the loop, what's on disk versus still in your head (paths, no diff dumps), the commits you made and whether the tree is clean, and the first action on resume. This is a pause, not a final report.
