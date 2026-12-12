# Self-Explanatory

Every claim, reference, and rule stands on its own across all four audience tiers without shared chat history, screen memory, or mental translation. Neither a human scanning a reply nor a fresh agent starting with empty context shares your working memory.

**Pattern:**

- **Decontextualize every reference (`self-contained`).** Eliminate **exophoric references** (pointing outside the text to prior chat, screen state, or hidden premises), **unanchored anaphora** (dangling "it", "this", "they", "the above", "these two", "point 2", "上述", "前者"), and unexpanded internal shorthand ("the three platforms" -> "GPT, Gemini, and Claude"). Copy source identifiers and project glossary terms verbatim in their original language and keep one consistent name throughout. Add a file path with its section heading or line number when evidence must be checked, and state what that source establishes: a path is an address, not an explanation.
- **Unpack abstract nominalizations into concrete causality.** Replace opaque category labels that hide who did what ("fixed race condition, optimized cache invalidation, avoided dirty writes"; "improved sync experience") with **actor + trigger or action + observable outcome** ("saving twice in a row let stale cache overwrite the latest draft and drop the save; removing the redundant cache now writes the final submission"). Preserve established domain and glossary terms verbatim rather than dumbing prose down into layperson baby-talk.
- **Keep distilled rules executable from zero session context.** When writing or evolving a skill, `AGENTS.md` rule, spec, or execution ticket from a conversation, state the target role, trigger condition, and action positively and explicitly so a fresh agent with zero prior chat executes it without guessing hidden conversation context.

**Contrast anchors:**
- Changelog or product copy: ❌ "Three platforms now support tab renaming, improving sync experience." -> ✅ "GPT, Gemini, and Claude chat titles now automatically mirror the browser tab title."
- Change or bug report: ❌ "Fixed state race condition and optimized cache invalidation to prevent dirty writeback." -> ✅ "Saving twice in a row let stale cache overwrite the latest draft and drop the save; removing the redundant cache now writes the final submission."

**The test:** Could a reader with zero prior chat, screen context, or mental translation identify every subject and act on every claim on the first read?

Distinct from [principle-write-for-where-it-is-read](write-for-where-it-is-read.md) (audience-tier boundaries), [principle-everything-at-hand](everything-at-hand.md) (2D visual co-location on human pages), [principle-files-describe-the-present](files-describe-the-present.md) (keeping durable files free of diff history), and [unslop](../../../unslop/SKILL.md) (removing AI filler, hedging, and punctuation tells).
