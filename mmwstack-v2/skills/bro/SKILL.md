---
name: bro
description: "Single entry for aligning understanding and preparing prompts: route to the matching clarity skill, or restate your goal and last reply plainly. Use only for /bro."
disable-model-invocation: true
---

Check what the user asks after `/bro`.

If they ask for one of the jobs below, make the matching call and follow that skill in full instead of the default restatement:

- Call the Skill tool with "recall" to rebuild context across recent chats, branches, and issues before resuming.
- Call the Skill tool with "teach" to teach a new skill or concept across sessions in a learning workspace.
- Call the Skill tool with "big-pics-little-words" to explain or draw this as a standalone HTML page, diagram, wireframe, or mockup.
- Call the Skill tool with "reframe" when I can't name what I'm building yet. Teach me the expert words and neighboring-field terms, then rewrite my description.
- Call the Skill tool with "sharpen" when the task is already named. Make my draft prompt deeper, not bigger, with expert raw material, methods, and an outside check.

Pick the best fit from intent, even when phrased informally. If two fit closely, pick the likelier one and deliver it directly; mention the alternative in one line only if needed.

Otherwise (bare `/bro`, or the user wants alignment on their ask or your last reply):

1. Restate in your own words what the user's goals are and what problem they are trying to solve.
2. If there is a prior reply they didn't follow, restate it with a little context in the user's language, in the style of ASD-STE100 Simplified Technical English, using the repository's `GLOSSARY.md` (follow `GLOSSARY-MAP.md` when there is more than one). Skip jargon and speak like one human talking to another.
