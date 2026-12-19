---
name: research
description: "Investigate a question across code, git/PR history, or external primary sources and return a cited answer or saved report."
---

# Research

Act as a lead researcher orchestrating parallel subagents to investigate a topic, then synthesize a grounded report yourself in the main chat. Do not spawn another agent to synthesize. All investigation findings return to the main chat.

If another agent assigned you a single track or question directly, investigate only that scope under step 3 without spawning subagents, and return your verified findings and remaining gaps to the parent agent.

## Workflow

1. Orient first: clarify scope only if genuinely ambiguous. If the topic is unfamiliar, run one quick search to map the landscape. For narrow or single-fact lookups, answer directly or use at most 2 subagents; for broad topics, decompose into 3 to 5 non-overlapping sub-questions (cap at 2 to 3 on slow or high-thinking models).
2. Gather in parallel: spawn concurrent fresh subagents via [host-dispatch](../host-dispatch/SKILL.md) with the `reader` role (use browser access when a sub-question needs full-page reads of live or authenticated pages). If subagent tools are unavailable, execute the search tracks directly. Give each subagent its work issue URL, known sources, a distinct angle, time frame, source scope, and paths to [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md) and [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md).
3. Keep evidence primary: tell subagents to verify claims against primary sources (live code, git/PR/ADR history, official docs, specs, first-party APIs) rather than search snippets or secondary write-ups, follow every claim back to the source that owns it, include exact quotes or raw outputs for key numbers, and stop and return verified findings plus remaining gaps to the main chat when primary sources are exhausted or blocked instead of looping. Only cite URLs you have opened this session. For design rationale, motivation, or regression history, answer from the record (introducing and later commits, PR discussions, issues, and ADRs) rather than guessing intent from current code; cite what authors wrote, label inferences, and state what the record leaves unanswered.
4. Resolve gaps and avoid straggler stalls: read findings as they arrive. If most subagents finish and one track stalls, cancel the stalled worker under [host-dispatch](../host-dispatch/SKILL.md) and move on. Run one targeted follow-up pass with `reader` subagents only if important gaps remain, and spawn a fresh `reader` verification subagent only for high-stakes or data-heavy reports.
5. Synthesize: when saving a durable report (requested by the operator, invoked by Wayfinder, or spanning multi-track findings), write the Markdown report yourself in the main chat under [technical-writing](../technical-writing/SKILL.md) (matching the Diátaxis mode to the question—Explanation for mechanisms, decisions, and discovery; Reference for pure API or spec lookup—and applying any target-repository reader baseline), stage each payload file under `/tmp/mmw/research/<repo>-<slug>/` (unless the invoker explicitly passes a repository file path), verify it with `node ../mmw-mode/scripts/check-output.mjs --kind research <file.md>` (resolved relative to this skill directory) and fix every reported line, then save per [Save and hand over](#save-and-hand-over) while keeping the chat handoff to a short pointer and key decisions. For ad-hoc read-only questions with no saved report needed, reply directly in chat in concise prose. Apply [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md), [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md), [principle-files-describe-the-present](../mmw-mode/references/principles/files-describe-the-present.md), [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md), inline clickable citations, the full question with a 2-sentence top-line summary, the investigation date, relevant versions and ticket links, and a brief Unresolved section whenever sources conflict or data is missing.

## Save and hand over

Save durable reports to a **GitHub Issue** via `gh` by default (write to a repository file only when the invoker explicitly passes a file path). Search open and closed issues in the target repository for the same question before opening a new one, and update the matching issue in place when the question is the same.

Choose the target issue:

- For a `wayfinder:research` decision ticket or a standalone research work issue, write directly to that issue.
- When invoked from an ongoing parent problem or spec whose downstream work remains open, open a dedicated child research issue (`mmw:problem`, attached as a GitHub sub-issue of the parent) so the research issue closes on completion while the parent stays open.
- For standalone durable research with no supplied issue, open a new `mmw:problem` issue via [to-tickets](../to-tickets/SKILL.md#open).

Apply the **60,000-character** per-payload safety threshold (under GitHub's 65,536-character hard limit for issue bodies and comments):

- **Single-body (`<= 60,000` characters total):** write the complete report in the issue body (preserving `## Problem` or `## Question`), including metadata (investigation date, last updated date, relevant versions/commits), the 2-sentence top-line summary, full cited sections, and `## Unresolved` when applicable. Update in place by editing the issue body.
- **Chapter-chunked (`> 60,000` characters total):** keep the issue body as a cover containing `## Problem` or `## Question`, metadata (`Chunked: N parts`, investigation date, last updated date, relevant versions), the 2-sentence top-line summary, key comparisons or decisions, a linked table of contents pointing to each comment anchor (`#issuecomment-<id>`), and `## Unresolved`. Split the report body cleanly at top-level or second-level headings (never mid-table or mid-code-block) into comments of `<= 60,000` characters each. Start line 1 of every part comment with `<!-- research-part: k/N | updated: YYYY-MM-DD -->` followed by `# Part k/N: <section>`. Read back the posted comment URLs and update the issue body's table of contents immediately.
- **In-place updates:** when revising a chunked report, edit the matching `research-part` comments in place via `gh api` and refresh the issue body's table of contents and update date rather than appending contradicting follow-up comments. If a revision shrinks the part count, mark removed trailing comments `[SUPERSEDED]` on line 1 and drop them from the table of contents.

Close every dedicated research issue immediately after writing and reading back the saved report (`gh issue close`). Closed issues stay readable and searchable via `gh issue view` and `gh issue list --search`, and can be edited in place if revisited.

Do not save `overview.html` or `assets/` inside the repository. When the operator explicitly requests a human visual companion, build it with [big-pics-little-words](../big-pics-little-words/SKILL.md) (archiving to the HTML Portfolio when available) and link it from the research issue. Keep large logs, media, caches, and temporary downloads under `/tmp/mmw/research/<repo>-<slug>/`; retain only safe excerpts or stable controlled-storage links in the issue, and keep credentials and raw customer data out of GitHub issues. When findings establish durable architectural, platform, or business constraints, distill them into the repository's `docs/adr/` or glossary and link the closed research issue as evidence.

Done when the cited report is saved on its GitHub issue (with verified table-of-contents links for any chunked parts), linked from any parent issue or Wayfinder map, and the dedicated research issue is closed.
