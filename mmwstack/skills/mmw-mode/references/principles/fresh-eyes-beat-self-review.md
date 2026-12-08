# Fresh Eyes Beat Self-Review

Isolate review, verification, eval grading, and retry or fix rounds in a fresh context instead of letting the author judge or patch inside its own conversation history.

An author anchors on the reasoning that produced its draft and rationalizes bugs, dropped requirements, and weak evidence as intended. Handing the finished artifact to a fresh context removes that anchoring and forces the claim to stand on the artifact alone.

- Pass the fresh context only the artifact, its upstream sources or baseline, and the explicit check or rubric. Omit the author's persuasive narrative and intermediate dead ends.
- For fix rounds and retries, pass the original brief, every later directive, and the prior branch or report to a fresh worker rather than continuing a polluted session unless state is costly to move.
- Keep read-only reviewers and verifiers independent from the writer so neither shares the other's confirmation bias.
- A fresh read-only delegate (or dispatched lens group) that times out, fails, or returns no report is `not run`, never zero findings. Retry once; if it still fails, or when no fresh subagent is available, follow the invoking skill's own fallback instead of counting a missing check as a pass.

Distinct from [principle-guard-the-context-window](guard-the-context-window.md), which delegates to protect token budget. This principle isolates to remove cognitive anchoring and self-review bias even when the conversation is short.
