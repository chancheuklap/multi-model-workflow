# Fresh Eyes Beat Self-Review

Isolate independent review, verification, and eval grading in a fresh context instead of letting the author judge its own work.

An author anchors on the reasoning that produced its draft and rationalizes bugs, dropped requirements, and weak evidence as intended. Handing the finished artifact to a fresh context removes that anchoring and forces the claim to stand on the artifact alone.

- Pass the fresh context only the artifact, its upstream sources or baseline, and the explicit check or rubric. Omit the author's persuasive narrative and intermediate dead ends.
- When a session is stuck or polluted by failed approaches, reset to a fresh worker with the original brief, later directives, and current branch or report; routine bounded fix rounds on a healthy session-tier `PR owner` may resume the same session.
- Keep read-only reviewers and verifiers independent from the writer so neither shares the other's confirmation bias.
- A fresh read-only delegate (or dispatched lens group) that times out, fails, or returns no report is `not run`, never zero findings. Retry once; if it still fails, or when no fresh subagent is available, follow the invoking skill's own fallback instead of counting a missing check as a pass.

Distinct from [principle-guard-the-context-window](guard-the-context-window.md), which delegates to protect token budget. This principle isolates to remove cognitive anchoring and self-review bias even when the conversation is short.
