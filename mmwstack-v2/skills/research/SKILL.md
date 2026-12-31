---
name: research
description: Investigate a question against primary sources or synthesize a body of material. Use for standalone research reports and evidence or outlines needed by another skill.
---

# Research

Establish the requested scope and who will use the findings. For a single fact, return the answer, source and limits to the requester and stop. For a collection, follow the contents behind the entry point even when the user supplies a single URL.

## Collect

Investigate the question against **primary sources** (official docs, source code, specs, first-party APIs), not a secondary write-up of them. Follow every claim back to the source that owns it. Start with supplied material. Inventory the parts in scope and follow the references that determine their behavior.

For a standalone investigation, spin up a **background agent** with a fresh context window when available. Give it the question, scope and sources. Ask for findings with citations and gaps. Assigned readers do the reading directly.

## Synthesize a subject

1. **Digest.** Read each in-scope source in full, in sections for long material. Retrieve missing passages when a result is truncated. Cut generic wisdom. Explain how the parts work together, what changes the result and where the explanation stops applying. Keep contradictions visible. Report conflicting primary sources and their evidence.
2. **Outline.** Map every section to its source materials. Cut or research any unsourced section. Check the reverse direction too. Locate each major topic and each branch that changes the reader’s decision in the outline. Recover missing evidence before drafting or identify the gap.

For example, a tool can review proposed changes or execute an approved plan. A reader who understands the distinction can predict which action follows from a new request.

## Return the work

- **Supporting another task.** Stop at the requested evidence or outline. Return it to the caller with source locations, conflicting evidence and unresolved questions. The caller owns the format, drafting and delivery. No separate report or repository write.
- **Standalone research.** Call the Skill tool with "technical-writing" for prose. Draft section by section from the source-backed outline. If a section stalls, return to the relevant source. Cut redundancy, fix broken flow and mark gaps. Cite each claim’s source. Use the requested destination or the project’s research policy. Otherwise save a single Markdown file where the repo keeps such notes.

Method adapted from [Waza Learn](https://github.com/tw93/Waza/blob/2e4da8393179ad2b6e3a3c4286518e8cabe729dc/skills/learn/SKILL.md) ([license](LICENSE.md)).
