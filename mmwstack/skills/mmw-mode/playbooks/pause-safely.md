### Pause safely

**You own a clean stop. Leave a checkpoint a cold-start agent can resume from.** This is explicit only. On "keep going", "going to bed, keep going", or "don't stop", do not pause.

1. Stop at a safe boundary. Finish the current atomic step or back out of it. Start nothing new, and force-close active nested subagents via [host-dispatch](../../host-dispatch/SKILL.md).
2. Take no irreversible action to pause. No PR and no push unless you already had one out.
3. Make the work durable. Commit uncommitted edits as one clear `wip:` commit on the current branch so nothing is lost. If the tree is broken, say so in the commit body in one line.
4. Write the resume note off-context. Start it with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (branches, PRs, issues) before acting on it. Capture intent, what you were doing, progress and what's verified, current state, next steps, key files, and gotchas. For compaction, a local note such as `/tmp/<slug>-resume.md` is enough. For a handoff to another environment, put the note where the next agent can read it. If a [show-me-your-work](../../show-me-your-work/SKILL.md) trail exists, point at it instead of duplicating it.

**Reply:** where you are in the loop, what's on disk versus still in your head (paths, no diff dumps), the commits you made and whether the tree is clean, and the first action on resume. This is a pause, not a final report.
