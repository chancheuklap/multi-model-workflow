# Frontier audit checklist and context switches

Use this reference when auditing existing skills, `AGENTS.md` files, or prompts for legacy constraints, or when choosing between effort- and model-dependent tradeoffs. Keep routine authoring principles in [SKILL.md](../SKILL.md).

## Kill list: legacy constraints to remove

| ID | Pattern to cut or replace | Failure mode on frontier models | Replacement |
| :--- | :--- | :--- | :--- |
| **K1** | Colliding rules, accumulated model patches, or downstream `"skip/except"` overrides for an overbroad upstream rule | Burns reasoning tokens reconciling contradictions; pruning obsolete system-prompt rules removes drag with zero eval loss. | Narrow overbroad rules at their source instead of adding skip patches; delete obsolete patches first on each model generation and re-add mitigations only if observed. |
| **K2** | Fixed micro-step recipes for non-fragile tasks | High-adherence models follow rigid steps literally and break on real-world variation, inflating tokens and code length. | State goal, causal rationale, invariants, and binary completion criteria; lock exact steps only for narrow-bridge fragile operations. |
| **K3** | Blanket `"always ask"` or absolute `"never"` for recoverable actions | Triggers **caution pile-up**: frontier models obey `never` and broad approval clauses literally and stall on routine safe work. | Pre-authorize local reversible actions, reversible assumptions, and safe test-fix loops; restrict approvals to irreversible or external actions. |
| **K4** | Generic post-action verification rituals (`"double-check your work"`, `"re-verify"`) on high-effort self-verifying runs | Self-verifying models already check work natively; mandatory rituals add redundant lookups and latency with zero accuracy gain. | Delete generic post-action rituals on high-effort flagship runs; keep explicit binary done criteria when effort is low or a specific check command is required (see S1). |
| **K5** | Shouting emphasis boosters (`CRITICAL`, `MUST`, `IMPORTANT`, `"be extra careful"`, `"if in doubt, use [tool]"`) | Acts as an uncalibrated secondary effort signal, causing tool/skill overtriggering and unnecessary cost. | Use plain conditional phrasing (`Use this tool when...`) stating applicability and reason; raise effort parameters when output is shallow. |
| **K6** | Forced visible reasoning scaffolds (`<thinking>` / `<brainstorm>` tags, `"think"` tools, `"write out your reasoning"`) or `"do not think"` rules | Native interleaved thinking handles reasoning; prompting for visible reasoning can trigger refusal classifiers, and `"do not think"` can leak internal tags. | Remove visible reasoning scaffolds and anti-thinking lines; govern thinking depth through effort settings. |
| **K7** | Per-tool-call reviewers and mandatory fact-finding specialists | Intermediate reviewers add heavy token/latency overhead without accuracy gain; mandatory fact-finding specialists cause duplicate parent lookups. | Verify finished output instead of every tool call; default to a single agent, reserving mandatory fresh-eyes subagents strictly for post-work evaluation where self-review bias corrupts the verdict. |
| **K8** | Blanket `"before every edit, read X, Y, Z"` mandates in always-loaded files, or discovery-catalog triggers so broad that every task fires them | Burns context on trivial edits and accelerates lossy compaction that drops edge-case constraints. | Replace with narrow, discriminating conditional **navigation pointers** that clearly separate when a doc applies from when it does not; move situational workflows into on-demand skills. |
| **K9** | Multi-example few-shot tool scripts in skills and duplicated tool instructions in system prompts | Tool few-shot examples constrain frontier exploration space; repeating tool rules in system prompts is a legacy recency-bias workaround. | Put tool usage rules solely in the tool definition; steer workflows with expressive schemas, enums, and concise constraints (see S3). |
| **K10** | Baseline domain basics, vague `"avoid generic AI"` slogans, date-conditional rules, and arbitrary numeric caps (e.g., 500-line body caps, gerund naming) | Wastes context, swaps one default cliché for another, rots over time, or enforces unfounded heuristics. | Omit discoverable basics; spend tokens on non-obvious conventions, concrete ban lists, and a `Gotchas` section. |

## Context switches: rules that invert by condition

Do not hardcode one side of a tradeoff across every model, effort level, or task class.

| ID | Tension | Choose A when | Choose B when |
| :--- | :--- | :--- | :--- |
| **S1** | **Verification prompts** | **High-effort self-verifying flagship:** delete generic `"double-check"` / `"run tests"` rituals. | **Low/medium effort or explicit acceptance check:** state binary done criteria (`implement -> run -> inspect -> fix`, writing a test first if none exists). |
| **S2** | **Scope vs initiative** | **Minimal diffs or overeager models:** add explicit minimal-scope guards, skip unrequested tests, and **omit codebase-ownership framing** (which inflates output tokens substantially and overrides `"no drive-by refactors"`). | **Architectural consolidation or early-stopping models:** add carry-through or anti-shortlist rules only after observing premature stops or conservative shortlists. |
| **S3** | **Few-shot examples** | **Rigid syntactic output format or domain reasoning pattern:** supply 3 to 5 XML `<example>` pairs. | **Agentic tool calls and reusable workflows:** omit few-shot examples and use clear interfaces and constraints. |
| **S4** | **Multi-tier shared skills** | **Flagship-only users:** keep skills lean with minimal scaffolding. | **Mixed flagship and lightweight tiers:** keep `SKILL.md` concise, push detailed fallback recipes into optional `references/`, and test across every target tier. |
| **S5** | **Long-horizon memory** | **State lives cleanly on disk** (git, progress files, tests): prefer fresh context resets to eliminate compaction drift. | **Mid-session reasoning continuity matters:** use compaction while pinning hard goals and invariants outside compacted history. |
| **S6** | **Review topology** | **Routine repository PR review:** tune one primary reviewer with repo rules and cumulative pass context. | **High-stakes semantic or architectural checks:** pair a reviewer from a different model family to break shared blind spots. |
| **S7** | **Parallel vs sequential tools** | **Independent read/query calls on models supporting parallelism:** batch in parallel (throttling heavy local builds). | **Models explicitly preferring sequential tool turns (or host-bottlenecked shells):** execute sequentially. |
| **S8** | **Time and budget visibility** | **Multi-agent pacing:** pass elapsed time against a timeout to encourage parallelization (still enforce a hard host timeout). | **Cost-sensitive or injection-sensitive models:** hide large token budgets that invite overspending, never place per-step countdowns inside or right after tool results, and delete chat `"think carefully"` lines. |

Avoid generalizing single-model quirks (such as model-specific formatting, fixed word-count limits, or tool-casing quirks) into cross-model skills; keep runtime quirks in model adapters or host configuration.

## Empirical validation

- **Measure before and after.** Validate prompt simplifications and skill edits on representative tasks, tracking task success rate, latency, and cost per successful task rather than relying on intuition.
- **Isolate `AGENTS.md` rules by A/B replay.** When an instruction file appears to misdirect a session, replay the exact prompt twice on the same repository commit and model (rule unchanged vs removed or edited) to measure impact on quality, tool calls, and tokens.
- **Test across tiers and fresh contexts.** Author with one instance and test with a fresh executor across every model tier that consumes the skill; inspect real execution traces (actual runs, not just file reads) and target-environment triggers to promote repeatedly used references, retire unused tools while salvaging non-obvious gotchas, and delete dead workflows.
