# Self-Explanatory

Every claim, reference, and rule stands on its own across all replies and documents without shared chat history, screen memory, or mental translation. Neither a human scanning a reply nor a fresh agent starting with empty context shares your working memory.

Apply the rule from context when it is already clear. Consult the examples when drafting a standalone artifact or a role instruction, or when a reference or causal claim is hard to anchor.

**Pattern:**

- **Decontextualize every reference (`self-contained`).** Eliminate **exophoric references** (pointing outside the text to prior chat, screen state, or hidden premises), **unanchored anaphora** (dangling "it", "this", "they", "the above", "these two", "point 2", "上述", "前者"), and unexpanded internal shorthand ("the three platforms" -> "GPT, Gemini, and Claude"). For readers who work in the code (agents, specs, execution tickets, reviews), copy source identifiers verbatim; for the operator, name concepts in plain business words, explain unfamiliar terms and add a source identifier only when they need it to act. Copy project glossary terms verbatim in their original language and keep one consistent name throughout. Add a file path with its section heading or line number when evidence must be checked, and state what that source establishes: a path is an address, not an explanation. Use descriptive link text. In a spec or ticket, describe the agreed behavior or interface and follow the template's rules about including future implementation paths.
- **Unpack abstract nominalizations into concrete causality.** Replace opaque category labels that hide who did what with **actor + trigger or action + observable outcome**.
- **Keep distilled rules executable from zero session context.** When writing or evolving a skill, `AGENTS.md` rule, spec, or execution ticket from a conversation, state the target role, trigger condition, and action positively and explicitly so a fresh agent with zero prior chat executes it without guessing hidden conversation context.

**Contrast anchors:**
- Changelog or product copy: ❌ "Three platforms now support tab renaming, improving sync experience." -> ✅ "GPT, Gemini, and Claude chat titles now automatically mirror the browser tab title."
- Change or bug report: ❌ "Fixed state race condition and optimized cache invalidation to prevent dirty writeback." -> ✅ "Saving twice in a row let stale cache overwrite the latest draft and drop the save; removing the redundant cache now writes the final submission."

**The test:** Could a reader with zero prior chat, screen context, or mental translation identify every subject and act on every claim on the first read?
