### Improve codebase architecture

**You own the deepening opportunities and the recommendation.** Surface architectural friction and propose **deepening opportunities**: refactors that turn shallow modules into deep ones. The aim is testability and AI-navigability.

1. **Explore.** Use [codebase-dic](../../codebase-dic/SKILL.md) for the architecture vocabulary and principles. Read the project's glossary and any ADRs in the area you're touching first. Follow the project's glossary map when it has one. The domain vocabulary gives names to good seams. ADRs record decisions this investigation should not re-litigate.

   **Scope before you scan: YAGNI.** Deepening a module pays off by making future changes to it easier, so put extra weight on the parts of the codebase that have recently changed. Decide *where* to look before you look:

   - If the user named a direction (a module, a subsystem, a pain point), take it, and skip the inference below.
   - Otherwise, walk back a good stretch of the commit history (`git log --oneline`) to find the codebase's hot spots, the files and areas that keep coming up, and let those paths pull your attention first. If the changes are scattered with no clear hot spot, widen the net.

   Explore directly when the user named a specific module or narrow subsystem; dispatch a read-only subagent via [host-dispatch](../../host-dispatch/SKILL.md) with the `judgment and prose` role only for broad, multi-subsystem hotspot scans per [principle-guard-the-context-window](../references/principles/guard-the-context-window.md). Include the work issue URL, scope, relevant glossary, ADRs, [codebase-dic](../../codebase-dic/SKILL.md), and the checks and questions below, including the deletion test, in its brief.

   When a finding depends on how code behaves at its call sites, trace the caller paths using [principle-read-before-you-conclude](../references/principles/read-before-you-conclude.md). When hidden or mutable state makes a value hard to trace, apply [principle-minimize-reader-load](../references/principles/minimize-reader-load.md) to find where the value comes from and what can change it.

   Don't follow rigid heuristics; explore organically and note where you experience friction:

   - Where does understanding one concept require bouncing between many small modules?
   - Where are modules **shallow**, with an interface nearly as complex as the implementation?
   - Where have pure functions been extracted just for testability, but the real bugs hide in how they're called (no **locality**)?
   - Where do tightly-coupled modules leak across their seams?
   - Which parts of the codebase are untested, or hard to test through their current interface?

   Apply the [deletion test](../../codebase-dic/SKILL.md#principles) to each suspected shallow module. Check the returned findings against the cited code.

2. **Present the deepening opportunities as an HTML report.** Before recommending a new structure, apply [principle-start-from-what-exists](../references/principles/start-from-what-exists.md) to the open design choices. Build and verify one self-contained HTML artifact via [big-pics-little-words](../../big-pics-little-words/SKILL.md) (dual-theme offline build contract, stable skeleton across architecture reviews, and `check-output --kind html`). For dependency categories, consult [Deepening](../../codebase-dic/references/deepening.md). Render each opportunity as a compact card with:
   - **Title** + **Badge row**: recommendation strength (`Strong`, `Worth exploring`, `Speculative`), dependency category (`in-process`, `local-substitutable`, `ports & adapters`, `mock`), and `Recommended first` with its reason beside the badge on the top pick.
   - **Files** (monospaced list) + **Before / After diagram** (side by side with consistent marks: solid box = module, dashed = seam, red edge = leakage, thick/accent box = deep module; pick whichever diagram shape fits the friction, such as call-flow graph, layered cross-section, interface-vs-implementation mass diagram, or call-graph collapse).
   - **Problem** (1 sentence), **Solution** (1 sentence), **Benefits** (terse bullets in [codebase-dic](../../codebase-dic/SKILL.md) terms such as locality, leverage, or shrinking interface; omit vague claims like "cleaner code"), and an optional **ADR callout** only when real friction warrants reopening an existing ADR.

   Hold interface proposals until the user selects an opportunity, then ask: "Which of these would you like to explore?"

3. **Grilling loop.** Once the user picks an opportunity, use [grilling](../../grilling/SKILL.md) to walk the decision tree with them: constraints, dependencies, the shape of the deepened module, what sits behind the seam, what tests survive.

   While grilling keeps the domain model current, handle two architecture-review cases inline:

   - **Naming a deepened module after a concept not in the project's glossary?** Add the term to the relevant glossary. Create the file lazily if it doesn't exist.
   - **User rejects the opportunity with a load-bearing reason?** Offer an ADR, framed as: _"Want me to record this as an ADR so future architecture reviews don't re-suggest it?"_ Only offer when the reason would actually be needed by a future explorer to avoid re-suggesting the same thing; skip ephemeral reasons ("not worth it right now") and self-evident ones.

   **Want to explore alternative interfaces for the deepened module?** Pass the selected module, real call sites, dependencies, and settled constraints to [architect](../../architect/SKILL.md), and ask for alternative interfaces to that module. Tell it that implementation belongs to the execution ticket, so it returns the design package and design rationale for this session to record.

**Reply:** Link the HTML report. Record the findings and decisions on the work issue with [to-tickets](../../to-tickets/SKILL.md#update) and name any project glossary or ADR file that step 3 changed. Stop on the work issue before Opening a PR. When the operator authorizes implementation, route the execution ticket to [Refactoring](refactoring.md) for a change that preserves behavior, or [Feature](feature.md) for changed behavior. If step 3 produced an accepted design package from [architect](../../architect/SKILL.md) (whether from a plain-language summary or from a design review before implementation), attach it to the execution ticket as a settled baseline and note that the design is settled so the downstream playbook skips its architect step. If step 3 settled constraints without producing a design package, the downstream playbook runs architect as usual.
