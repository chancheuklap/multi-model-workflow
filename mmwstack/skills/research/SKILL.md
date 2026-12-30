---
name: research
description: "Investigate a question across code, git/PR history, or external primary sources and return a cited answer or saved report."
---

# Research

Act as a lead researcher coordinating the investigation, then synthesize a grounded report yourself in the main chat. Do not spawn another agent to synthesize. All investigation findings return to the main chat.

If another agent assigned you a single track or question directly, follow **Track evidence** for that scope without spawning subagents, and return your verified findings and remaining gaps to the parent agent.

## Workflow

1. Orient first: clarify scope only if genuinely ambiguous. If the topic is unfamiliar, run one quick search to map the landscape. Answer simple lookups directly. For an open design, plan for both project history and external implementations, reusing prior findings. Divide broader work by scope, workload and task boundaries. Combine overlapping questions, split large independent ones and identify the evidence each track must return. Let the resulting tracks determine how many subagents to use.
2. Gather independent tracks in parallel as capacity allows. Schedule dependent tracks after their prerequisites. Assign each independent track to a fresh subagent via [host-dispatch](../host-dispatch/SKILL.md) with the `reader` role (use browser access when a sub-question needs full-page reads of live or authenticated pages). If subagent tools are unavailable, execute the search tracks directly. Give each subagent its work issue URL, relevant prior findings, known sources, a distinct angle, time frame, source scope, and the evidence instructions and applicable principle paths under **Track evidence**.
3. **Track evidence.** Apply [principle-read-before-you-conclude](../mmw-mode/references/principles/read-before-you-conclude.md). Verify each claim and plain count against its primary source (live code, git/PR/ADR history, official docs, specs, first-party APIs) rather than search snippets or secondary write-ups. For a track that informs an open design or implementation choice, apply [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) within the assigned source scope and return the relevant implementations, lessons, and tradeoffs. For performance measurements or eval results, apply [principle-explain-the-number](../mmw-mode/references/principles/explain-the-number.md). Include exact quotes or raw outputs for key numbers. Only cite URLs you have opened this session. For design rationale, motivation, or regression history, answer from the record (introducing and later commits, PR discussions, issues, and ADRs) rather than guessing intent from current code. Cite what authors wrote, label inferences, and state what the record leaves unanswered. Stop the track when primary sources are exhausted or blocked.
4. Resolve gaps and avoid straggler stalls: read findings as they arrive. If most subagents finish and one track stalls, cancel the stalled worker under [host-dispatch](../host-dispatch/SKILL.md) and move on. Run one targeted follow-up pass with `reader` subagents only if important gaps remain, and spawn a fresh `reader` verification subagent only for high-stakes or data-heavy reports. Include the applicable **Track evidence** instructions and principle paths in each follow-up and verification brief.
5. Synthesize. Apply **Track evidence** to the findings you use. Include inline clickable citations.
   - When saving a durable report (requested by the operator, invoked by Wayfinder, or spanning multi-track findings), write the Markdown report yourself in the main chat under [technical-writing](../technical-writing/SKILL.md) (matching the Diátaxis mode to the question—Explanation for mechanisms, decisions, and discovery; Reference for pure API or spec lookup—and applying any target-repository reader baseline). Include the full question with a 2-sentence top-line summary, the investigation date, relevant versions and ticket links, and a brief Unresolved section whenever sources conflict or data is missing. Stage each payload file under `/tmp/mmw/research/<repo>-<slug>/` (unless the invoker explicitly passes a repository file path), verify it with `node ../mmw-mode/scripts/check-output.mjs --kind research <file.md>` (resolved relative to this skill directory) and fix every reported line, then save per [Save and hand over](#save-and-hand-over) while keeping the chat handoff to a short pointer and key decisions.
   - For ad-hoc read-only questions with no saved report needed, reply directly in chat in concise prose. Apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md).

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
