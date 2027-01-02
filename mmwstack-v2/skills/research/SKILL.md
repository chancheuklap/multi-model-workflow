---
name: research
description: Conduct deep, multi-agent research on complex topics by spawning parallel subagents that independently search, analyze, and synthesize information. Use for broad surveys, multi-angle investigations, or exhaustive comparisons. Do not use for simple factual lookups. Also use when another skill requests evidence or an outline.
license: Apache-2.0
metadata:
  author: Google Gemini
  origin: gemini-original
  version: "1.0.0"
---

# Deep Research

**Assigned Reader:** Investigate your question directly within the assigned scope and budget. Follow the evidence requirements in step 3. Return verified findings with source locations, conflicting evidence and remaining gaps to the caller. Stop without further delegation or publication.

Act as a lead researcher orchestrating parallel subagents to investigate a complex topic, then synthesize a grounded report.

## Workflow

Before each dispatch, use the `Reader` row of `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). If a required setting is unavailable, report it and hold that assignment. Start each new Reader with fresh context and read-only access. Supply the question, original sources, permitted actions and the Assigned Reader instructions with step 3. Resume the original Reader for follow-ups.

1. Orient first: clarify scope only if genuinely ambiguous. If the topic is unfamiliar, run one quick search to map the landscape. For narrow or single-fact lookups, answer directly or use at most 2 subagents; for broad topics, decompose into 3 to 5 non-overlapping sub-questions (cap at 2 to 3 on slow or high-thinking models).
2. Gather in parallel: spawn concurrent `Reader` subagents (use available browser tools within granted access when a sub-question needs full-page reads of live or authenticated pages). If subagent tools are unavailable, execute the search tracks directly. Give each subagent a distinct angle, time frame, source scope, and a budget of at most 8 to 12 web searches or tool steps.
3. Keep evidence primary: tell subagents to verify claims against primary sources rather than search snippets, include exact quotes or raw outputs for key numbers, and return partial verified findings plus remaining gaps when they hit their search budget instead of looping.
4. Resolve gaps and avoid straggler stalls: read findings as they arrive. Let healthy Readers finish without interruption or duplicate work. Run one targeted follow-up pass only if important gaps remain, and spawn a fresh verification subagent only for high-stakes or data-heavy reports. Have the verification Reader independently check key claims and figures against the original sources. Report any independent check that could not run.
5. Synthesize: For a single fact, return the answer, source and limits directly. When supporting another task, return the requested evidence or outline with source locations, conflicts and gaps. In both cases, stop without a separate report or repository write. The caller owns any further drafting and delivery.

   For standalone research, write the final report using [technical-writing](../technical-writing/SKILL.md) and the operator’s reading preferences, matching the user's language in a clear, concise style, with inline clickable citations, a 2-sentence top-line summary, and a brief Unresolved section whenever sources conflict or data is missing. When writing an artifact, keep chat output to a short pointer and key decisions.

   Use the requested destination or the project’s research policy. If neither specifies the output, save one Markdown file where the project keeps such notes.

   For HTML, give the available HTML workflow the verified material, sources and report requirements for layout and delivery. Reuse the evidence and investigate only new gaps. Pass along any Portfolio request with the `research` purpose. If the workflow handles archiving, return its link. Otherwise use `sync-html-artifact` when available for an approved archive. Deliver standalone HTML and flag any pending archive request.

Adapted from [Google Gemini’s deep-research](https://github.com/google-gemini/demolab/blob/19edd061dae1c4d792928177b7b8a16f0de8e7b6/skills/deep-research/SKILL.md) ([Apache-2.0](LICENSE.md)). Modified for mmwstack-v2 dispatch, delegation and delivery.
