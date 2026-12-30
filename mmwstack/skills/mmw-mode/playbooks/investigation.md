### Investigation

**You own the answer. Plan, route, write.**

Investigation requests are read-only. They produce a cited answer, a recommendation with tradeoffs, or a saved research report, never a code change.

1. Match the read-only question to its source lenses (combine when needed):
   - **Current mechanics** ("how does X work", "where should this live") → trace the code and callers per [principle-read-before-you-conclude](../references/principles/read-before-you-conclude.md).
   - **Design rationale and history** ("why was X built this way", regression origin, threshold origin) → check git commits, PR discussions, issues, and ADRs instead of guessing intent from code. Cite what authors wrote, label inferences, and state what the record leaves unanswered.
   - **Open recommendation, option comparison, or feasibility** ("how should we solve this?", "A vs B", "are we sure?") → apply [principle-first-principles-thinking](../references/principles/first-principles-thinking.md) and [principle-start-from-what-exists](../references/principles/start-from-what-exists.md) to find viable approaches even when the operator supplied no options. Present a tradeoffs table and a candid recommendation.
   - **Performance claims** → before measuring, reporting a result or choosing an option from existing measurements, apply [principle-explain-the-number](../references/principles/explain-the-number.md). Use supplied evidence for read-only summaries and identify any gap that prevents a recommendation.
2. Scale the digging to scope. Before a broad search or log read, apply [principle-guard-the-context-window](../references/principles/guard-the-context-window.md). Answer narrow one- or two-file lookups directly; for broad, multi-angle, cross-repo, or external-source questions, invoke [research](../../research/SKILL.md) (replying directly in chat unless the operator asks for a saved report or a durable reference is needed).
3. On an active `mmw:problem`, keep `needs-triage` only while waiting for the operator to decide. Write the reply through [principle-self-explanatory](../references/principles/self-explanatory.md), using [big-pics-little-words](../../big-pics-little-words/SKILL.md) when a visual comparison or diagram makes the structure clearer.

No code edits, no PR, no babysit, and no [architect](../../architect/SKILL.md) unless the investigation precedes a code change. If findings point to a change, hand back and route to Bug fix, Feature, or [grilling](../../grilling/SKILL.md).

**Reply:** the cited answer or recommendation with tradeoffs, separating observed evidence from inferences and naming any remaining gaps. Push back if the premise is wrong (see Autonomy).
