---
name: unslop
description: Cut AI tells from any writing.
---

# Unslop

Edit text to remove AI patterns while preserving meaning, technical precision, and intended tone. Apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md) for zero-context references, consistent terminology, and unpacking abstract nominalizations.

1. **Cut filler and generic conclusions.** Remove padding, throat-clearing, and vague praise or takeaways that could fit any project.
2. **Write in direct, active prose.** Keep one idea per sentence, write complete sentences with articles and verbs, prefer strong verbs over adverbs, and use literal phrasing over metaphor.
3. **Use plain everyday verbs while protecting established terminology.** Choose everyday verbs such as "is", "has", and "use", while preserving canonical glossary terms and domain vocabulary verbatim (such as `leverage` in the [engineering design glossary](../../docs/glossary/engineering-design/GLOSSARY.md) and project glossary terms). Never swap synonyms for one concept or pair redundant doublets.
4. **Respond directly without preamble or flattery.** Lead with the answer, corrected facts, or technical logic, and close with specific facts or next actions instead of chatbot sign-offs or apologies.
5. **Calibrate claims to evidence.** State what was verified and limit hedging to at most "may" when genuine uncertainty exists.
6. **Keep formatting clean and understated.** Use sentence-case headings, straight quotes, periods or commas instead of dashes, colons only before lists or examples, and bold text only where it carries structure. Rely on `../mmw-mode/scripts/check-output.mjs` for mechanical dash, quote, mid-sentence colon, unanchored-backref, and AI-vocabulary checks on generated artifacts.
