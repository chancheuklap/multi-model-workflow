---
name: writing-for-agents
description: "Guide for writing and optimizing agent docs (skills, AGENTS.md, CLAUDE.md)."
---

Reference for writing and optimizing any document an agent consumes: a skill, an `AGENTS.md` / `CLAUDE.md`, a doc reached by a pointer. The packaging differs; the writing does not: the same levers help keep required constraints and completion criteria consistent across runs.

Apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md) and [principle-files-describe-the-present](../mmw-mode/references/principles/files-describe-the-present.md) to new prose. Preserve literal commands, template fields and trigger phrases. Change only the words needed to fix an identified problem. Leave unaffected text intact and move it verbatim when reorganizing. Rewrite only on explicit request.

When the document you're writing or editing is a skill, also apply [Skill mechanics](#skill-mechanics) for role framing, invocation triggers, cross-host packaging, and closing checks. When auditing existing instructions for legacy constraints or weighing task constraints, read [frontier-audit-checklist.md](references/frontier-audit-checklist.md).

## Loading and routing

Once an agent loads a skill, its entire `SKILL.md` enters the context; the same applies to each reference document it loads. Account for this when arranging step transitions and routing between documents and skills.

Loading a document exposes all its branches, not permission to execute them all. Name the active role, the entry condition, and the completion condition. At each call, state which part the agent uses, what it returns, and where execution resumes. Later steps remain conditional on their entry conditions even when they are already visible. Reading another role's reference does not transfer that role. A reference saves context only until it is loaded; headings and inline skill calls do not create a fresh context. Never route a subagent through a coordinator router just to reach a shared tool, and verify no subagent-reachable leaf or standalone skill links back into the coordinator router.

## Context pointers

A **context pointer** is a reference held in the agent's context that names some out-of-context material and encodes the condition for reaching it. A visible skill description is one. A line in `AGENTS.md` naming a doc is the same object. One name, one object; a name shared by two objects is an ambiguous pointer. The pointer's _wording_, not its target, decides when the agent reaches the material, and how reliably. A must-have target behind a weakly worded pointer is a variance bug: sharpen the wording first, and inline the material only if sharpening fails.

A pointer does two jobs: state what the material is, and list the **branches** that should trigger reaching it (a branch is a distinct case the document handles, so different runs take different paths through it). Distinguish three pointer patterns: a **compact discovery catalog** (a short, low-cost trigger index kept open so the agent can flexibly pull single-source leaves when unforeseen judgment calls arise; each entry must use a narrow, discriminating counter-default trigger rather than an all-tasks blanket trigger that collapses into K8), a **surgical conditional pointer** (an explicit single-source link at the exact step that requires it, which is healthy progressive disclosure rather than an "extra hop" to copy-paste away), and an **unconditional pointer pile-up** (chaining four or five unrelated files onto one sentence or wrapping a command in multi-hop prose, which is the anti-pattern to cut). When excluding or skipping a document, name it in plain text without attaching a clickable file-path pointer. Every word of an always-loaded pointer costs on every turn, so it earns even harder pruning than the body:

- **Front-load the leading word**: the pointer is where it does its triggering work.
- **One trigger per branch.** Synonyms that rename a single branch are one branch written twice; collapse them and keep only genuinely distinct branches.
- **Cut identity the body already carries.**

## The two loads

Every document and pointer you add spends one of two budgets:

- **Context load** is the cost of always-loaded material on the agent's window: an `AGENTS.md` line, the visible fields of a skill catalog entry, anything sitting in context every turn, spending tokens and attention whether or not it fires.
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

Match **degrees of freedom** to task fragility and variability before writing steps. On open or multi-path work, give high freedom: state the goal, causal rationale, hard invariants, and verifiable completion criteria rather than fixed micro-steps. Use medium freedom (parameterized templates marked as exact or adaptable) for preferred patterns, keep expert methods as guidance, and reserve low freedom (exact commands or a fixed sequence of checks) for user-specified methods or operations where variation causes failure.

When a document uses ordered steps, every step ends on a **completion criterion**, the condition that tells the agent the work is done. Two properties make it a lever:

- **Clarity**: can the agent tell done from not-done? A vague bound ("understanding reached") invites **premature completion**: ending the step before it is genuinely done, attention slipping to _being done_. The visible steps still ahead (the **post-completion steps**) supply the pull; the criterion's clarity is the resistance. Defend in order: **sharpen the bound first** (local and cheap); only if it is irreducibly fuzzy _and_ you observe the rush, hide the later steps by splitting the sequence. Hiding only works across a real context boundary (a hand-off or dispatch to a fresh agent; an inline call leaves the later steps in context and clears nothing).
- **Demand**: how much it requires. "Every modified model accounted for" forces thorough work where "produce a change list" does not. Demand drives **legwork** (the digging the agent does within the work, latent in the wording rather than written as its own step), and it is not step-bound: "every rule applied" binds a body of flat reference just as "every step done" binds a sequence, which is how an all-reference document still carries an exhaustiveness bar.

The strongest criteria are both checkable and exhaustive. When an action carries mandatory downstream duties within the authorized stage, include them in the workflow's completion criterion so operator approval pauses and resumes the same workflow rather than ending before the side effect. If blocked, try another authorized method, finish independent work and report any gap. Get approval before materially changing the deliverable, scope or a source the user specified.

## When to split

Splitting one document into two spends one of the two loads, so split only when the cut earns it:

- **By sequence**: split a run of steps where the post-completion steps tempt the agent to rush the one in front of it. Keeping them out of view drives more legwork on the current task. Beware the reverse: merging sequences exposes each step's later steps to what follows, inviting premature completion.
- **By invocation** (skills): before creating a skill, apply [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) to existing skills, their callers, and upstream methods. Promote to a top-level model-invoked skill only when the capability needs independent discovery or a distinct leading word the user or model triggers on its own. Within a bundled skill pack installed together, internal references shared only by a few sibling skills belong under the primary caller's `references/` and are reached by relative link rather than adding another entry to the discovery catalog.
- **By actor (isolated subagent).** Handle simple lookups and local edits directly. Avoid per-tool-call reviewers and duplicate fact-finding specialists. Split a step into a fresh subagent when running it in the same context could compromise its goal (self-review bias, anchoring on a prior draft, conflicting objectives, or distinct read/write permissions) or when parallel independent investigations justify the session cost. Isolate concurrent write workspaces. State what the isolated actor may read, what it must not read, what it decides, and the exact handoff output it returns; the delegate inherits the caller's hard constraints, so confirm compatibility before delegating.

## Leading words

A **leading word** is a compact concept already living in the model's pretraining that acts as a direct pointer into pretrained knowledge. Repeated consistently, it anchors execution in the body and invocation in a pointer. Reach for leading words in two tiers:

1. **Established disciplinary and domain terms (first choice).** Prefer verified terms from computer science, logic, linguistics, design, or the project's `GLOSSARY.md` (`idempotence`, `Diátaxis`, `exophoric reference`, `abstract nominalization`, `vertical slice`, `counterexample`). Pair a specialist term with a concrete example when its application is ambiguous. When you only have a vague description and have not yet found the domain term, use [reframe](../reframe/SKILL.md) to locate established terminology before writing the rule.
2. **Coined or metaphorical shorthand (second choice).** Use compact shorthand (`_lesson_`, `_fog of war_`, `_tracer bullets_`, `_tight_`, `_red_`) only when no established domain term fits or when naming a repo-local binary state, and record any durable local term in the glossary. Define unfamiliar shorthand at first use.

Hunt for opportunities to refactor with leading words. A triad spelled out at three sites, a vague paragraph describing a known failure class, or a pointer spending a sentence to gesture at one idea may admit a more precise term:

- "pointing back to prior chat or dangling pronouns" -> **exophoric reference** / **unanchored anaphora**.
- "turning concrete actors and actions into opaque status nouns" -> **abstract nominalization**.
- "fast, deterministic, low-overhead" -> _tight_ (a _tight_ loop).
- "a loop you believe in" -> _red_, turning a fuzzy gate into a binary observable state (the loop goes _red_ on the bug, or it doesn't).

Keep the concrete action, business outcome, conditions and constraints that the term alone would leave implicit.

**Positive framing, concrete bans, and caution pile-up.** Frame target formats and workflows positively and match the prompt's own formatting to the desired output. When overriding strong model defaults (such as generic visual clichés, code golf, or premature stop patterns), list the concrete forbidden patterns rather than vague anti-generic slogans. Watch for **caution pile-up**: agents may follow absolute prohibitions (`never`) and broad approval rules literally, stalling on safe work. Reserve absolute prohibitions for explicit user limits, privacy, safety, role limits and irreversible actions. State when a preferred method applies.

## Pruning

- Keep each meaning in a **single source of truth**: one authoritative place, so changing the behaviour is a one-place edit. **Duplication** (the same meaning in more than one place) costs maintenance and tokens, and inflates a meaning's prominence on the ladder past its real rank. (The accidental inverse of a leading word, which repeats a token on purpose, never the meaning.)
- The **environment** is a source of truth too (`package.json` scripts, config files, the directory layout, `--help` output, native harness transcripts, git history, PRs, check receipts), and a document that restates it is a **cache**: a copy of a lookup, earning its load only when the lookup is expensive. Cache what the agent cannot find by looking: the unwritten convention, the reason behind a choice, the gotcha no config confesses. Leave one-file, one-command lookups to the environment where they cannot go stale, and skip manual agent self-reporting trails whenever native artifacts already prove the work (keep structured logs only when the loop itself reads per-iteration measurements).
- Check every line for **relevance**: does it still bear on what the document does? A line loses relevance by never bearing on the task (mere exposition, or a branch that should be disclosed) or by going stale as the behaviour or world it describes changes. Shorter documents are easier to keep relevant. Without a pruning discipline the default fate is **sediment**: stale layers that settle because adding feels safe and removing feels risky, until you must core down through them to find what is still live.
- **Review edits by meaning.** Compare who must do what, under which conditions, with whose permission and when to stop in the original and the edit. Check callers, references and applicable official guidance. If uncertain, retain the text and flag the ambiguity. Use [Empirical validation](references/frontier-audit-checklist.md#empirical-validation) only on explicit user request.
- Hunt **no-ops** sentence by sentence: cut only the redundant clause. Delete a whole sentence only if none of it carries a distinct requirement, rationale, condition, exception or safeguard, even in familiar business or safety advice. When output is too shallow, do not escalate prose into shouting boosters (`CRITICAL`, `MUST`, `IMPORTANT`, or "be extra careful"): boosters can invite unnecessary tool calls. Tune effort parameters, sharpen verifiable completion criteria, or tighten applicability conditions instead.
- Keep **load-bearing why** explanations. Pruning cuts redundant restatements and filler, not the causal model or mental frame that lets an agent handle edge cases no bullet names (such as why a root directory keeps hooks active, why a reader misses buried text, or what default bias a rule counters). Before cutting an explanatory sentence, check whether removing it turns a generalizable judgment into a brittle formatting rule; if it does, keep the shortest causal version in the document that owns the rule.

## Unhobbling and boundaries

- **Prune legacy scaffolding.** Audit existing prompts against [frontier-audit-checklist.md](references/frontier-audit-checklist.md) to strip obsolete constraints, verification rituals, and model-era patches, and to account for task risk, dependencies and available tools.
- **Separate autonomy from approval.** Establish the authorized scope first. Within it, pre-authorize safe, local, reversible actions (editing, running local tests on disposable data, making and stating reversible assumptions) while keeping explicit approval gates for destructive, irreversible, or externally visible actions. Omit unattended carry-through prompts from interactive sessions, and never rely on persistence prose without host-level confirmation gates.
- **Keep harness concerns out of prose.** Do not stack prompt rules to solve problems that belong to the harness, scripts, or CI: control reasoning depth via effort parameters, enforce security, secret, and explicit role-contract permission or isolation boundaries in sandboxes and host hooks immediately whenever expressible (reserve "only when observed" for speculative workflow constraints), cap retries and timeouts in the loop, keep prefixes and tool definitions append-only for caching, and verify software behavior with deterministic checks and live end-to-end runs when the claim or risk requires them. Auto-inject static role docs and deterministic routing context from launchers or scripts instead of instructing parent agents to hand-copy them into briefs.

## When rules collide

When an instruction document accumulates colliding rules or repeated patches fail to stop the same failure class, apply [principle-attack-the-premise](../mmw-mode/references/principles/attack-the-premise.md): first narrow any overbroad rule's scope at its source rather than layering a downstream "skip" or "except" patch in another file. If collisions persist, stop adding prose rules and restructure one layer up in order: **Information** (separate raw evidence, inference, confirmed decisions, and deliverables), **Judgment** (order competing decision priorities), **Workflow** (clarify stage inputs, pass criteria, and rollback targets), and **Actor isolation** (per [When to split](#when-to-split)).

## Skill mechanics

- **Who uses it.** Name the role and the moment before any step: the role is the identity of the agent reading the skill, and the moment is the job they are in the middle of. Write the prompt for that role at that moment (the worker landing a ticket is told what to change; the reviewer it sends is told what to judge and report while leaving reviewed files untouched). When drafting for someone else, name the recipient and purpose. Include only the context that reader needs, including evidence needed for engineering handoffs. A prompt that names no role hands every job in the material to whoever opened it. When two roles need the same judgment or workflow, extract that shared layer into one role-agnostic source and keep each role's document to its thin boundary (what only that role owns or must not do), rather than duplicating the workflow across role files.
- **Invocation.** A **model-invoked** skill keeps an accurate `description` for hosts that display it during discovery (model-invocation always includes user reach). Give it a clear name and state required triggers at the call site. Apply the [Context pointers](#context-pointers) rules in full. If a skill is missed, check whether it was listed and which cues were visible before changing any wording.
- **Gotchas and iterative authoring.** Start minimal from observed baseline failures rather than speculative prose, keep concrete non-obvious environment traps in a `Gotchas` section, pick one default tool or library with narrow conditional escape hatches, and review edits by meaning as described under [Pruning](#pruning).
- **Deterministic scripts and self-documenting CLIs.** Apply [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) before adding a script. Bundle repeatable checks or utilities as scripts so shell execution spends context tokens only on stdout rather than source code. Keep flags, defaults, role mappings, usage examples, and recovery error hints inside the CLI's `--help` and exit messages; keep Markdown focused on what `--help` cannot express (when to invoke, cross-tool policies, and fallback routes). State explicitly whether the agent should run a script (`Run foo.py`) or read it (`See foo.py`), handle expected errors inside the script, justify non-obvious timeouts or retry constants, and allow adaptation only for examples and scripts marked as templates. Follow prescribed entry points and safety checks for operational scripts.
- **Cross-host layout and editable destinations.** Keep links from `SKILL.md` to `references/` one level deep so hosts load them reliably. Edit only the authoritative editable source: write standalone project or personal skills to a user-editable skills directory that the host discovers, and route managed skill-pack edits to their source repository rather than patching installed plugin caches, synced copies, or managed built-ins.
- **Closing check.** Before finishing a skill edit, confirm YAML frontmatter parses with non-empty `name` and `description`, every linked `references/` or `scripts/` path exists (codifying full-repo relative `.md` link verification and retired-name guards as an automated test in multi-skill repositories), every distilled rule obeys [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md) from zero session context, and each **leading word** preserves the intended meaning.
