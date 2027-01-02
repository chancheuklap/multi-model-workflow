---
name: research
description: Conduct deep, multi-agent research for broad surveys, multi-angle investigations, or exhaustive comparisons. Use for standalone reports or to gather evidence or an outline for another task.
license: Apache-2.0
metadata:
  author: Google Gemini
  origin: gemini-original
  version: "1.0.0"
---

# Deep Research

**Assigned Reader:** Investigate your question directly within the assigned scope and budget. Use available browser tools for live or authenticated pages within granted access. Apply step 3 and return verified findings with source locations, conflicting evidence and remaining gaps to the caller. Stop there, without further delegation or publication.

**Lead researcher:** Orchestrate parallel subagents to investigate a complex topic, then synthesize the requested result.

## Workflow

1. Orient first: clarify scope only if genuinely ambiguous. If the topic is unfamiliar, run one quick search to map the landscape. For narrow or single-fact lookups, answer directly or use at most 2 subagents; for broad topics, decompose into 3 to 5 non-overlapping sub-questions (cap at 2 to 3 on slow or high-thinking models).
2. Gather in parallel: before each dispatch, use the `Reader` row of `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Spawn fresh, read-only Readers concurrently. Give each Reader the Assigned Reader instructions and step 3, the question, original sources, a distinct angle, time frame, source scope, permitted actions and a budget of at most 8 to 12 web searches or tool steps. If the host lacks subagent tools, follow the Assigned Reader instructions for each track yourself, then synthesize the results. If a required role setting is missing or unavailable, report it and hold that assignment.
3. Keep evidence primary: verify claims against primary sources rather than search snippets, include exact quotes or raw outputs for key numbers, and return partial verified findings plus remaining gaps when you hit the search budget instead of looping.
4. Resolve gaps: read findings as they arrive. Let healthy Readers finish without interruption or duplicate work. Run one targeted follow-up pass only if important gaps remain, resuming the original Reader for each delegated track. Only for high-stakes or data-heavy reports, dispatch a fresh Reader to independently check key claims and figures against the original sources. Report any independent check that could not run.
5. Synthesize for the requester:
   - **Single fact:** Return the answer, source and limits directly.
   - **Supporting another task:** Return the requested evidence or outline with source locations, conflicts and gaps. The caller owns drafting and delivery. Stop without writing a separate report or changing the repository.
   - **Standalone report (including HTML):** Use [technical-writing](../technical-writing/SKILL.md) for prose. Follow the operator’s reading preferences and requested language. Include inline clickable citations, a 2-sentence top-line summary, and a brief Unresolved section whenever sources conflict or data is missing. Use the requested destination or the project’s research policy. If neither specifies the output, save one Markdown file where the project keeps such notes.

     For HTML, give the available HTML workflow the verified material, sources and report requirements for layout and delivery. Reuse the evidence and investigate only new gaps. Pass along any Portfolio request with the `research` purpose. If the workflow handles archiving, return its link. Otherwise use `sync-html-artifact` when available for an approved archive. Deliver standalone HTML and flag any pending archive request.

When writing an artifact, keep chat output to a short pointer and key decisions.

Adapted from [Google Gemini’s deep-research](https://github.com/google-gemini/demolab/blob/19edd061dae1c4d792928177b7b8a16f0de8e7b6/skills/deep-research/SKILL.md) ([Apache-2.0](LICENSE.md)). Modified for mmwstack-v2 dispatch, delegation and delivery.
