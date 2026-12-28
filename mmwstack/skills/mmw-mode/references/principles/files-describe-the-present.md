# Files Describe the Present

A file describes its subject, never its own history.

**Pattern:**
- **Code, guides and reference docs.** Whatever you write, a new file or an edit, carries only what is true of the subject now, in the form its author would give it writing it fresh today. Include old formats or migration steps while readers still need them to act.
- **Specs and tickets.** Distinguish the approved target from current behavior. Preserve the original problem, decisions, evidence and outcomes where the template calls for them.
- What changed and why belongs in your reply and in the commit message. The file itself has no memory.
- The exception is a file whose subject is a decision, a change, or an investigation: an ADR, a changelog, a commit message, a decision log, or a dated research report records the alternatives considered, what superseded what, and why, because that record is the subject.
- This rule is about what the file says, not how you edit it. When it will not affect the end result, surgically edit the file rather than rewrite the entire thing.

This covers the whole file, prose and code alike; [no-comments](../../../no-comments/SKILL.md) decides which code comments survive.
