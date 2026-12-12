---
name: writing-for-agents
description: "Guide for writing and optimizing agent docs (skills, AGENTS.md, CLAUDE.md)."
---

Reference for writing and optimizing any document an agent consumes: a skill, an `AGENTS.md` / `CLAUDE.md`, a doc reached by a pointer. The packaging differs; the writing does not: the same levers make each one predictable, since the agent takes the same _process_ every run rather than producing the same output.

Apply [unslop](../unslop/SKILL.md) and [principle-files-describe-the-present](../mmw-mode/references/principles/files-describe-the-present.md) to new prose. Preserve literal commands, template fields and trigger phrases.

When the document you're writing or editing is a skill, also apply [Skill mechanics](#skill-mechanics) for role framing, invocation triggers, cross-host packaging, and closing checks. When auditing existing instructions for legacy constraints or weighing model- and effort-dependent tradeoffs, read [frontier-audit-checklist.md](references/frontier-audit-checklist.md).

## Loading and routing

Once an agent loads a skill, its entire `SKILL.md` enters the context; the same applies to each reference document it loads. Account for this when arranging step transitions and routing between documents and skills.

Loading a document exposes all its branches, not permission to execute them all. Name the active role, the entry condition, and the completion condition. At each call, state which part the agent uses, what it returns, and where execution resumes. Later steps remain conditional on their entry conditions even when they are already visible. Reading another role's reference does not transfer that role. A reference saves context only until it is loaded; headings and inline skill calls do not create a fresh context. Separate role-entry routers (triage, human-facing approvals, issue orchestration) from role-agnostic shared execution workflows: never route a subagent through a coordinator router just to reach a shared tool, and never escape router bloat by copy-pasting shared workflow or principle prose into a narrow role doc. After extracting a shared skill, delete the legacy section and dual-pointer remnants across callers so ownership stays single-source, and verify no subagent-reachable leaf or standalone skill links back into the coordinator router.

## Context pointers

A **context pointer** is a reference held in the agent's context that names some out-of-context material and encodes the condition for reaching it. A skill's description is one; a line in `AGENTS.md` naming a doc is the same object. The pointer's _wording_, not its target, decides when the agent reaches the material, and how reliably. A must-have target behind a weakly worded pointer is a variance bug: sharpen the wording first, and inline the material only if sharpening fails.

A pointer does two jobs: state what the material is, and list the **branches** that should trigger reaching it (a branch is a distinct case the document handles, so different runs take different paths through it). Distinguish three pointer patterns: a **compact discovery catalog** (a short, low-cost trigger index kept open so the agent can flexibly pull single-source leaves when unforeseen judgment calls arise; each entry must use a narrow, discriminating counter-default trigger rather than an all-tasks blanket trigger that collapses into K8), a **surgical conditional pointer** (an explicit single-source link at the exact step that requires it, which is healthy progressive disclosure rather than an "extra hop" to copy-paste away), and an **unconditional pointer pile-up** (chaining four or five unrelated files onto one sentence or wrapping a command in multi-hop prose, which is the anti-pattern to cut). When excluding or skipping a document, name it in plain text without attaching a clickable file-path pointer. Every word of an always-loaded pointer costs on every turn, so it earns even harder pruning than the body:

- **Front-load the leading word**: the pointer is where it does its triggering work.
- **One trigger per branch.** Synonyms that rename a single branch are one branch written twice; collapse them and keep only genuinely distinct branches.
- **Cut identity the body already carries.**

## The two loads

Every document and pointer you add spends one of two budgets:

- **Context load** is the cost of always-loaded material on the agent's window: an `AGENTS.md` line, a skill description, anything sitting in context every turn, spending tokens and attention whether or not it fires.
- **Cognitive load** is the cost on the human: which documents exist and when to reach for each. The human is the index. Not a cost to minimise: it is the price of human agency; spend it where human judgement matters, remove it where it does not.

Material reached only through a pointer escapes context load at the price of the pointer's own line; material with no pointer at all rides entirely on cognitive load.

## Information hierarchy

A document is built from two content types: **steps** (the ordered actions the agent performs) and **reference** (definitions, rules, facts consulted on demand). The two mix freely: all steps (a recipe), all reference (a review's rules, this skill), or both. The core decision is where each piece sits on the **information hierarchy**, a ladder ranked by how immediately the agent needs the material:

1. **In-file step** is the primary tier: what the agent does, in order.
2. **In-file reference** is consulted on demand. Often a legitimately flat peer-set (every rule of a review on one rung), which is a fine arrangement, not a smell.
3. **Disclosed reference** is pushed out into a separate file, reached by a context pointer, loaded only when the pointer fires. Spans a sibling file in the same folder through fully external reference that lives anywhere and any document can point at.

Push too little down and the top bloats; push too much and you hide material the agent actually needs. That tension is the whole decision.

**Progressive disclosure** is the move down the ladder (out of the main file and behind a pointer) so the top stays legible. Not primarily a token optimisation: it is how the hierarchy is protected. Branching is the cleanest disclosure test: inline what every branch needs, and push behind a pointer what only some branches reach. When a document has steps, in-file reference that should be disclosed buries them and turns attending to them into a coin-flip: a variance lever, not just a legibility one.

**Co-location** is the within-file companion: where the ladder decides _how far down_ a piece sits, co-location decides _what sits beside it_ once there. Keep a concept's definition, rules, and caveats under one heading rather than scattered, so reading one part brings its neighbours with it. The test: the document should read like documentation written for the agent. Grouped material reads that way; scattered material does not. (Distinct from duplication: that repeats one meaning in two places; scattering fragments one meaning across many.)

**Sprawl** is the failure mode here: a document simply too long, even when every line is live and unique. Attention thins across the excess, and every extra line is one more to keep relevant. The cure is the ladder: disclose reference behind pointers, and split by branch or sequence so each path carries only what it needs.

## Steps and completion criteria

Match **degrees of freedom** to task fragility and variability before writing steps. On open or multi-path work, give high freedom: state the goal, causal rationale, hard invariants, and verifiable completion criteria rather than fixed micro-steps. Use medium freedom (parameterized templates marked as exact or adaptable) for preferred patterns, and reserve low freedom (exact commands or `plan -> validate -> execute`) strictly for fragile operations where variation causes failure.

When a document uses ordered steps, every step ends on a **completion criterion**, the condition that tells the agent the work is done. Two properties make it a lever:

- **Clarity**: can the agent tell done from not-done? A vague bound ("understanding reached") invites **premature completion**: ending the step before it is genuinely done, attention slipping to _being done_. The visible steps still ahead (the **post-completion steps**) supply the pull; the criterion's clarity is the resistance. Defend in order: **sharpen the bound first** (local and cheap); only if it is irreducibly fuzzy _and_ you observe the rush, hide the later steps by splitting the sequence. Hiding only works across a real context boundary (a hand-off or dispatch to a **FRESH AGENT**; an inline call leaves the later steps in context and clears nothing).
- **Demand**: how much it requires. "Every modified model accounted for" forces thorough work where "produce a change list" does not. Demand drives **legwork** (the digging the agent does within the work, latent in the wording rather than written as its own step), and it is not step-bound: "every rule applied" binds a body of flat reference just as "every step done" binds a sequence, which is how an all-reference document still carries an exhaustiveness bar.

The strongest criteria are both checkable and exhaustive.

## When to split

Splitting one document into two spends one of the two loads, so split only when the cut earns it:

- **By sequence**: split a run of steps where the post-completion steps tempt the agent to rush the one in front of it. Keeping them out of view drives more legwork on the current task. Beware the reverse: merging sequences exposes each step's later steps to what follows, inviting premature completion.
- **By invocation** (skills): split off a model-invoked skill when you have a distinct leading word that should trigger it on its own (a trigger word you actually use in your prompts), or another skill must reach it. You pay context load for the new always-loaded description, so that independent reach has to be worth it.
- **By actor (isolated subagent).** Apply [principle-fresh-eyes-beat-self-review](../mmw-mode/references/principles/fresh-eyes-beat-self-review.md). Split a step into a fresh subagent only when running it in the same context corrupts its goal, such as self-review bias, anchoring on a prior draft, conflicting objectives like faithful selection versus smooth writing, or distinct read and write permissions. Never split merely because a task has multiple steps or analytical angles. State what the isolated actor may read, what it must not read, what it decides, and the exact handoff output it returns.

## Leading words

A **leading word** is a compact concept already living in the model's pretraining that the agent thinks with while running the document (_lesson_, _fog of war_, _tracer bullets_). Repeated as a token, never as a sentence, it accumulates a distributed definition and anchors a whole region of behaviour in the fewest tokens, by recruiting priors the model already holds. Coining your own works if you define it clearly, but a made-up word recruits no priors: you pay in definition tokens what a pretrained word gives free; reach for an existing word first.

It anchors twice. In the body, _execution_: the agent reaches for the same behaviour every time the word appears, and inside flat reference it focuses attention on a class of thing to look for. In a pointer, _invocation_: when the same word lives in your prompts, your docs, and your codebase, the agent links that shared language to the material and reaches it more reliably.

Hunt for opportunities to refactor with leading words. A triad spelled out at three sites, a pointer spending a sentence to gesture at one idea. Each is a passage begging to collapse into a single token:

- "fast, deterministic, low-overhead" → _tight_ (a _tight_ loop).
- "a loop you believe in" → _red_, turning a fuzzy gate into a binary observable state (the loop goes _red_ on the bug, or it doesn't).

You win twice: fewer tokens, and a sharper hook for the agent to hang its thinking on. Assume every document is carrying restatements that leading words retire. Go find them.

**Positive framing, concrete bans, and caution pile-up.** Frame target formats and workflows positively and match the prompt's own formatting to the desired output. When overriding strong model defaults (such as generic visual clichés, code golf, or premature stop patterns), list the concrete forbidden patterns rather than vague anti-generic slogans. Watch for **caution pile-up**: high-adherence models obey absolute prohibitions (`never`) and broad approval rules literally, stalling on safe work. Reserve absolute prohibitions for genuinely irreversible boundaries, and express recoverable work as explicit autonomous-versus-approval rules.

## Pruning

- Keep each meaning in a **single source of truth**: one authoritative place, so changing the behaviour is a one-place edit. **Duplication** (the same meaning in more than one place) costs maintenance and tokens, and inflates a meaning's prominence on the ladder past its real rank. (The accidental inverse of a leading word, which repeats a token on purpose, never the meaning.) Keep workflow-specific output references to unique fields and structure while routing shared presentation craft to the single owning skill; if stripping overlap leaves only a few unique lines, fold them into the calling step and delete the reference rather than carving out an exemption in the owning skill.
- The **environment** is a source of truth too (`package.json` scripts, config files, the directory layout, `--help` output), and a document that restates it is a **cache**: a copy of a lookup, earning its load only when the lookup is expensive. Cache what the agent cannot find by looking: the unwritten convention, the reason behind a choice, the gotcha no config confesses. Leave the one-file, one-command lookups to the environment, where they cannot go stale, and never link an engine or config-schema reference from routine callers that only need to invoke the command.
- Check every line for **relevance**: does it still bear on what the document does? A line loses relevance by never bearing on the task (mere exposition, or a branch that should be disclosed) or by going stale as the behaviour or world it describes changes. Shorter documents are easier to keep relevant. Without a pruning discipline the default fate is **sediment**: stale layers that settle because adding feels safe and removing feels risky, until you must core down through them to find what is still live.
- Hunt **no-ops** sentence by sentence: an instruction the model already obeys by default pays load to say nothing. The test (does it change behaviour versus the default?) is model-relative, not reader-relative: two people disagreeing about a no-op disagree about the default, and settle it by running the document, not by debate. When a sentence fails, delete the whole sentence rather than trim words from it. When output is too shallow, do not escalate prose into shouting boosters (`CRITICAL`, `MUST`, `IMPORTANT`, or "be extra careful"): boosters act as uncalibrated effort signals that inflate tool calls and cost. Tune effort parameters, sharpen verifiable completion criteria, or tighten applicability conditions instead.
- Keep **load-bearing why** explanations. Pruning cuts redundant restatements and filler, not the causal model or mental frame that lets an agent handle edge cases no bullet names (such as why a root directory keeps hooks active, why a reader misses buried text, or what default bias a rule counters). Before cutting an explanatory sentence, check whether removing it turns a generalizable judgment into a brittle formatting rule; if it does, keep the shortest causal version in the document that owns the rule.

## Unhobbling and boundaries

- **Prune legacy scaffolding on model upgrades.** Remove colliding rules, fixed micro-step scripts for non-fragile tasks, blanket pre-edit read mandates, forced visible reasoning scaffolds (which can trigger refusal classifiers on models with native thinking), post-action verification rituals on self-verifying high-effort runs, and few-shot tool-usage examples that narrow exploration space (express workflows through clear tool schemas and constraints instead). See [frontier-audit-checklist.md](references/frontier-audit-checklist.md) for the full audit checklist and conditional switches.
- **Separate autonomy from approval.** Pre-authorize safe, local, reversible actions (editing, running local tests on disposable data, making and stating reversible assumptions) while keeping explicit approval gates for destructive, irreversible, or externally visible actions. Omit unattended carry-through prompts from interactive sessions, and never rely on persistence prose without host-level confirmation gates.
- **Keep harness concerns out of prose.** Do not stack prompt rules to solve problems that belong to the harness, scripts, or CI: control reasoning depth via effort parameters, enforce security, secret, and explicit role-contract permission or isolation boundaries in sandboxes and host hooks immediately whenever expressible (reserve "only when observed" for speculative workflow constraints), cap retries and timeouts in the loop, keep prefixes and tool definitions append-only for caching, and verify behavior with deterministic software checks and live end-to-end runs. Auto-inject static role docs and deterministic routing context already known to launchers or scripts (rewriting relative links to session-root paths) instead of instructing parent agents to hand-copy them into briefs, leaving a 1-line manual fallback only for non-script hosts. Cut manual agent self-reporting audit trails whenever native harness artifacts (transcripts, git history, PRs, check receipts) already prove the work, keeping structured logs only when the loop itself reads per-iteration measurements; avoid forcing a speculative universal Turn-1 preamble file onto every subagent regardless of role.

## When rules collide

When an instruction document accumulates colliding rules or repeated patches fail to stop the same failure class, first narrow any overbroad rule's scope at its source rather than layering a downstream "skip" or "except" patch in another file. If collisions persist, stop adding prose rules and restructure one layer up in order: **Information** (separate raw evidence, inference, confirmed decisions, and deliverables), **Judgment** (order competing decision priorities), **Workflow** (clarify stage inputs, pass criteria, and rollback targets), and **Actor isolation** (split into a fresh subagent only when shared context corrupts the step, per [When to split](#when-to-split)).

## Skill mechanics

- **Who uses it.** Name the role and the moment before any step: the role is the identity of the agent reading the skill, and the moment is the job they are in the middle of. Write the prompt for that role at that moment (the worker landing a ticket is told what to change; the reviewer it sends is told what to judge and report while leaving reviewed files untouched). A prompt that names no role hands every job in the material to whoever opened it. When two roles need the same judgment or workflow, extract that shared layer into one role-agnostic source and keep each role's document to its thin boundary (what only that role owns or must not do), rather than duplicating the workflow across role files.
- **Invocation.** A **model-invoked** skill keeps a `description`, so the agent can fire it autonomously and other skills can reach it (model-invocation always includes user reach). The description is the skill's top-level context pointer, paying permanent context load in exchange for discoverability, so apply the [Context pointers](#context-pointers) rules in full. A model-invoked skill whose content is all reference is also one home for shared reference that several skills invoke.
- **Gotchas and iterative authoring.** Start minimal from observed baseline failures rather than speculative prose. Maintain a `Gotchas` section for concrete traps the environment does not confess, pick one default tool or library with narrow conditional escape hatches, and refine the skill by testing in a fresh executor context and inspecting which files it actually reads (promoting frequently read files and pruning dead ones).
- **Deterministic scripts and self-documenting CLIs.** Bundle repeatable checks or utilities as scripts so shell execution spends context tokens only on stdout rather than source code. Keep flags, defaults, role mappings, usage examples, and recovery error hints inside the CLI's `--help` and exit messages; keep Markdown to 3-8 lines of what `--help` cannot express (when to invoke, cross-tool policies, and fallback routes). State explicitly whether the agent should run a script (`Run foo.py`) or read it (`See foo.py`), handle expected errors inside the script, justify non-obvious timeouts or retry constants, and instruct the agent to treat bundled multi-step workflow scripts as adaptable templates rather than rigid verbatim scripts.
- **Subagent delegation threshold.** Default to a single agent for standard work. Avoid per-tool-call reviewers and mandatory fact-finding specialists that duplicate parent lookups; reserve mandatory subagents for post-work fresh-eyes evaluators where same-context self-review bias genuinely corrupts the verdict (per [When to split](#when-to-split)). For optional delegation, state the session-cost threshold and the isolation, parallelism, or capability-tier criteria, keep read-only explorers separate from writers, and isolate concurrent write workspaces.
- **Cross-host layout and editable destinations.** Keep links from `SKILL.md` to `references/` one level deep so hosts load them reliably. Edit only the authoritative editable source: write standalone project or personal skills to a user-editable skills directory that the host discovers, and route managed skill-pack edits to their source repository rather than patching installed plugin caches, synced copies, or managed built-ins.
- **Closing check.** Before finishing a skill edit (especially in repositories without an automated frontmatter check), confirm YAML frontmatter parses with non-empty `name` and `description` and every linked `references/` or `scripts/` path exists.
