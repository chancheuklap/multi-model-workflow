# Frontier audit checklist and context switches

Use this reference when auditing existing skills, `AGENTS.md` files, or prompts for legacy constraints, or when choosing between tradeoffs imposed by the task or environment. Keep routine authoring principles in [SKILL.md](../SKILL.md).

## Kill list: legacy constraints to remove

| ID | Pattern to cut or replace | Risk | Replacement |
| :--- | :--- | :--- | :--- |
| **K1** | Colliding rules, accumulated model patches, or downstream `"skip/except"` overrides for an overbroad upstream rule | Conflicting instructions can obscure which rule applies. | Narrow overbroad rules at their source instead of adding skip patches; remove obsolete patches only when their purpose is accounted for. |
| **K2** | Fixed micro-step recipes for open tasks without a prescribed method | Rigid steps can break on real-world variation. | State goal, causal rationale, invariants, and binary completion criteria; lock exact steps only when the user requires them or correctness depends on them. |
| **K3** | Blanket `"always ask"` or absolute `"never"` for otherwise authorized, recoverable actions | Triggers **caution pile-up**: agents may follow broad approval clauses literally and stall on routine safe work. | Within the authorized scope, pre-authorize safe local reversible actions, reversible assumptions, and safe test-fix loops. Preserve explicit limits and approval gates (see [Unhobbling and boundaries](../SKILL.md#unhobbling-and-boundaries)). |
| **K4** | Generic post-action verification rituals (`"double-check your work"`, `"re-verify"`) | Repeated lookups may add no new evidence. | Delete generic post-action rituals. Keep explicit done criteria and specific checks required by the claim or risk (see S1). |
| **K5** | Shouting emphasis boosters (`CRITICAL`, `MUST`, `IMPORTANT`, `"be extra careful"`, `"if in doubt, use [tool]"`) | Can act as an uncalibrated secondary effort signal, causing tool/skill overtriggering and unnecessary cost. | Use plain conditional phrasing (`Use this tool when...`) stating applicability and reason; raise effort parameters when output is shallow. |
| **K6** | Forced visible reasoning scaffolds (`<thinking>` / `<brainstorm>` tags, `"think"` tools, `"write out your reasoning"`) or `"do not think"` rules | Prompting for visible reasoning can trigger refusal classifiers, and `"do not think"` can leak internal tags. | Remove visible reasoning scaffolds and anti-thinking lines; govern thinking depth through effort settings. |
| **K7** | Per-tool-call reviewers and mandatory fact-finding specialists | Intermediate reviewers can delay work or duplicate parent lookups. | Verify finished output instead of every tool call. Handle simple work directly. Split independent investigations or isolate judgment and permissions (see [When to split](../SKILL.md#when-to-split)). |
| **K8** | Blanket `"before every edit, read X, Y, Z"` mandates in always-loaded files, or discovery-catalog triggers so broad that every task fires them | Can consume context on trivial edits and hasten compaction that drops edge-case constraints. | Replace with narrow, discriminating conditional **navigation pointers** that clearly separate when a doc applies from when it does not; move situational workflows into on-demand skills. |
| **K9** | Unnecessary tool examples in skills and duplicated tool instructions in system prompts | Agents may mistake illustrative choices for required steps. | Keep tool usage rules in the tool definition and cross-tool policies at the call site. Steer workflows with expressive schemas, enums, and concise constraints (see S3). |
| **K10** | Baseline domain basics, vague `"avoid generic AI"` slogans, date-conditional rules, and arbitrary numeric caps (e.g., 500-line body caps, gerund naming) | Wastes context, swaps one default cliché for another, rots over time, or enforces unfounded heuristics. | Omit discoverable basics only when they carry no distinct constraint or rationale; spend tokens on non-obvious conventions, concrete ban lists, and a `Gotchas` section. |

## Context switches: rules that invert by condition

Choose by task, permissions and available resources. Apply the same criteria across models.

| ID | Tension | Choose A when | Choose B when |
| :--- | :--- | :--- | :--- |
| **S1** | **Verification prompts** | **No new evidence:** delete generic `"double-check"` reminders. | **Risk or explicit acceptance check:** state binary done criteria and the evidence needed, including real system checks for software behavior when required (e.g., `implement -> run -> inspect -> fix`, writing a test first if none exists). |
| **S2** | **Scope vs initiative** | **Minimal diffs:** add explicit minimal-scope guards, skip unrequested tests unless required by S1, and **omit codebase-ownership framing** that conflicts with `"no drive-by refactors"`. | **Authorized architectural consolidation:** add carry-through or anti-shortlist rules only after observing premature stops or conservative shortlists. |
| **S3** | **Few-shot examples** | **Strict format, special rule or error-prone tool call:** show what would otherwise be ambiguous. | **Open tasks and reusable workflows:** use clear interfaces and constraints. Mark illustrative examples as optional. |
| **S4** | **Shared skills** | **Common path:** keep `SKILL.md` concise. | **Conditional branches:** push detailed fallback recipes into optional `references/` with explicit triggers. |
| **S5** | **Long-horizon memory** | **State lives cleanly on disk** (git, progress files, tests): prefer fresh context resets to eliminate compaction drift. | **Mid-session reasoning continuity matters:** use compaction while pinning hard goals and invariants outside compacted history. |
| **S6** | **Review topology** | **Routine repository PR review:** tune one primary reviewer with repo rules and cumulative pass context. | **High-stakes semantic or architectural checks:** use an independent reviewer when prior context could bias the verdict. |
| **S7** | **Parallel vs sequential tools** | **Independent read/query calls with parallel tool support:** batch in parallel (throttling heavy local builds). | **Dependent calls or host-bottlenecked shells:** execute sequentially. |
| **S8** | **Time and budget visibility** | **Multi-agent pacing:** pass elapsed time against a timeout when independent work can run in parallel (still enforce a hard host timeout). | **Cost or injection risks:** hide large token budgets that invite overspending, never place per-step countdowns inside or right after tool results, and delete chat `"think carefully"` lines. |

Avoid generalizing single-model quirks (such as model-specific formatting, fixed word-count limits, or tool-casing quirks) into cross-model skills; keep runtime quirks in model adapters or host configuration.

## Empirical validation

Use these methods only when the user explicitly requests an experiment. Otherwise follow the [semantic review](../SKILL.md#pruning).

- **Measure before and after.** Validate prompt simplifications and skill edits on representative tasks, tracking task success rate, latency, and cost per successful task rather than relying on intuition.
- **Isolate `AGENTS.md` rules by A/B replay.** When an instruction file appears to misdirect a session, replay the exact prompt twice on the same repository commit and model (rule unchanged vs removed or edited) to measure impact on quality, tool calls, and tokens.
- **Test in a fresh context.** When requested, use a fresh executor in the target environment and inspect real execution traces (actual runs, not just file reads) and target-environment triggers to promote repeatedly used references, retire unused tools while salvaging non-obvious gotchas, and delete dead workflows.
