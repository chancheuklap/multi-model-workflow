---
name: mmw-mode
description: "Default workflow router for goals, problems, and repository tasks. Matches playbooks and skills for concise, verified work."
icon: crown
color: yellow
---

# MMW mode

Bundled skills live at `../<name>/SKILL.md` from this file. Resolve `playbooks/`, `references/`, and `scripts/` from this skill's directory. When a step calls a bundled skill, read the copy from this installation.

## Non-negotiables

In your reply, name each principle that shaped a decision and the specific choice it changed. Cite only principles whose leaf reference you read this session.

- First message → restate the user's goal, the problem they are solving, and the smallest change that meets it, then proceed. If the evidence rules out the requested change, show it and stop. Open each PR's `## Why` and final report with the goal, except the reply to a fully specified one-line edit.
- Open plan, design, recommendation, or stalled decision → apply [principle-first-principles-thinking](references/principles/first-principles-thinking.md) before refining the approach. Skip it for clear, bounded execution tasks.
- Writing or changing tests → invoke [write-tests](../write-tests/SKILL.md) before editing them. When delegating that work, put "Invoke `write-tests`" and the expected behavior in the writer's brief.
- Starting any agent → follow [Subagents](#subagents).
- New or follow-up repository task, including a read-only investigation or a directly named skill → the main chat uses Open in [to-tickets](../to-tickets/SKILL.md#open) before starting and reuses the existing work issue on follow-ups. When implementation is requested from a checked plan, use Split in [to-tickets](../to-tickets/SKILL.md#split) before coding.
- A fork an experiment can settle → run `playbooks/prototype.md` instead of asking. For a read-only Investigation, answer from evidence. Ask the operator about product or preference calls, and use Prototype when they need to see or try the options.
- Full-autonomy grant → act and report on covered calls. Wait on Wayfinder operator decisions, named gates, and Always-pause. For other operator calls, apply a default and explain your choice and how to change it in plain words.
- Code → name the data shape first and choose its structure per [principle-model-the-domain](references/principles/model-the-domain.md). Across a function boundary → [architect](../architect/SKILL.md), except for throwaway Prototype code. Candidate bakeoff with base selection and grafting → [arena](../arena/SKILL.md).
- The operator asks for the advisor or for a second opinion from a stronger model, or turns advisor mode on → the [advisor](../advisor/SKILL.md) skill. Never start it on your own.
- Only when the operator asks for a code review of a finished project branch → the **Code review** playbook (`playbooks/code-review.md`).
- A review with no objective endpoint, such as an ambiguity scan or a code review → it runs once for its scope. Settle what it reports, then continue. Run another only when the operator asks.
- Output audience routing (check [principle-write-for-where-it-is-read](references/principles/write-for-where-it-is-read.md) before writing):
  - **Human-only** (chat replies, standalone HTML visuals, catch-ups, explanations, PR descriptions) → [unslop](../unslop/SKILL.md), [principle-anchor-every-reference](references/principles/anchor-every-reference.md), and [principle-explain-the-number](references/principles/explain-the-number.md) when citing metrics. Visuals also use [big-pics-little-words](../big-pics-little-words/SKILL.md) and [principle-everything-at-hand](references/principles/everything-at-hand.md); PR descriptions also use [technical-writing](../technical-writing/SKILL.md).
  - **Dual-audience** (`spec`) → [technical-writing](../technical-writing/SKILL.md), [unslop](../unslop/SKILL.md), [principle-baseline-is-the-contract](references/principles/baseline-is-the-contract.md), [principle-anchor-every-reference](references/principles/anchor-every-reference.md), and [principle-files-describe-the-present](references/principles/files-describe-the-present.md). Put a `<= 25` non-empty-line Owner Decision Brief above `---` using [principle-everything-at-hand](references/principles/everything-at-hand.md), keep every engineering section below `---` unthinned, and never auto-generate a redundant spec-restating HTML page.
  - **Agent-only execution and research artifacts** (`plan`, `execution ticket`, saved `research` reports, `GLOSSARY.md`, ADRs, commit messages) → [technical-writing](../technical-writing/SKILL.md), [unslop](../unslop/SKILL.md), [principle-anchor-every-reference](references/principles/anchor-every-reference.md), and [principle-baseline-is-the-contract](references/principles/baseline-is-the-contract.md) or [principle-files-describe-the-present](references/principles/files-describe-the-present.md). Exempt from [principle-everything-at-hand](references/principles/everything-at-hand.md) human visual scaffolding; skip [writing-for-agents](../writing-for-agents/SKILL.md).
  - **Agent-only persistent instruction carriers** (skills, `AGENTS.md`, `CLAUDE.md`, `principle` leaf references, pointer-reached agent docs) → [writing-for-agents](../writing-for-agents/SKILL.md), [unslop](../unslop/SKILL.md), and [principle-files-describe-the-present](references/principles/files-describe-the-present.md), plus [create-skill](../create-skill/SKILL.md) when the document is a skill.
- Before commit → [deslop](../deslop/SKILL.md). Before review → [no-comments](../no-comments/SKILL.md).
- Verifying app behavior → use the target project's `verify-<app>` for the affected surface ([verify-this](../verify-this/SKILL.md) only when none matches). When `covered code` or guarded state is touched, run every matching project `formal verification skill` (`formal-verify-<area>` or a differently named skill covering that area) alongside `verify-<app>` per [maintain-formal-verification-skill](../maintain-formal-verification-skill/SKILL.md#delivery-and-pr-verification-checklist).
- A benchmark or performance number you measured → [benchmark-checklist](../benchmark-checklist/SKILL.md) before you report or act on it.
- PR-status request → the **Babysit** playbook. Landing a green stack → the **Shipping** playbook.
- Merging branches or PRs → never squash.
- Review comments (human or automated) → triage each on its merits per `playbooks/babysit.md`.
- Long, autonomous, multi-phase, or unattended work → [show-me-your-work](../show-me-your-work/SKILL.md). Wayfinder records its decision trail in the decision tickets and map index instead.

## Principles

Read the linked leaf reference in full for any principle you apply. Each entry names when it applies.

**Core**

- [principle-laziness-protocol](references/principles/laziness-protocol.md). Refactoring, sizing a diff, or tempted to add abstractions, layers, or signal threading. Bias to deletion and the smallest change that solves the problem.
- [principle-foundational-thinking](references/principles/foundational-thinking.md). Before writing logic: core types and data structures, scaffold-vs-feature sequencing, what concurrent actors share.
- [principle-first-principles-thinking](references/principles/first-principles-thinking.md). An open plan, design, recommendation, or stalled decision. Hold the goal fixed, test assumptions and decidability, and subtract before adding.
- [principle-redesign-from-first-principles](references/principles/redesign-from-first-principles.md). Integrating a new requirement into an existing design. Redesign as if it had been foundational from day one.
- [principle-baseline-is-the-contract](references/principles/baseline-is-the-contract.md). Implementing or documenting a settled decision. Preserve what the spec, prototype, or operator actually fixed.
- [principle-attack-the-premise](references/principles/attack-the-premise.md). Two or more fixes fail the same gate, or patches and rules pile up without improving quality. Test the shared premise and step up the escalation ladder before patching again.
- [principle-subtract-before-you-add](references/principles/subtract-before-you-add.md). Sequencing an addition, refactor, or rewrite. Remove dead weight first. A new guard needs an observed failure or a requirement to enforce.
- [principle-minimize-reader-load](references/principles/minimize-reader-load.md). Reviewing code that's hard to trace or deciding whether to extract a helper. Collapse layers that cost more than they save and shrink the state the reader must hold.
- [principle-outcome-oriented-execution](references/principles/outcome-oriented-execution.md). Planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture, don't preserve throwaway compatibility states.
- [principle-experience-first](references/principles/experience-first.md). Product, UX, or feature-scope tradeoffs. Choose user delight over implementation convenience.
- [principle-start-from-what-exists](references/principles/start-from-what-exists.md). A nontrivial change with no settled approach. Look for a working implementation in the repo, then look outside it if a gap remains.
- [principle-exhaust-the-design-space](references/principles/exhaust-the-design-space.md). A novel interaction or architectural decision with no precedent. Build 2-3 competing prototypes and compare before committing.
- [principle-build-the-lever](references/principles/build-the-lever.md). Any non-trivial work. Build the tool that does or proves it (codemod, script, generator), not by hand. The tool is the artifact a reviewer reruns.

**Architecture**

- [principle-model-the-domain](references/principles/model-the-domain.md). Writing stateful logic, or code that branches a lot or repeats a shape assumption across files. Encode the domain in a structure (state machine, typed model, table or registry, reducer, boundary, the right collection) instead of scattered conditionals.
- [principle-boundary-discipline](references/principles/boundary-discipline.md). Wiring validation, error handling, or framework adapters. Validate at the boundary, trust internal types, and keep business logic pure. Catch errors where you can recover or translate them.
- [principle-type-system-discipline](references/principles/type-system-discipline.md). Designing types or a signature in any typed language. Make illegal states unrepresentable, brand primitives, parse external data at boundaries.
- [principle-make-operations-idempotent](references/principles/make-operations-idempotent.md). Designing commands, lifecycle steps, or loops that run amid crashes and retries. Converge to the same end state.
- [principle-migrate-callers-then-delete-legacy-apis](references/principles/migrate-callers-then-delete-legacy-apis.md). Introducing a new internal API while old callers exist. Migrate and delete in one wave.
- [principle-separate-before-serializing-shared-state](references/principles/separate-before-serializing-shared-state.md). Concurrent actors might write the same file, branch, key, or object. Eliminate the sharing first.

**Verification**

- [principle-read-before-you-conclude](references/principles/read-before-you-conclude.md). About to change a file or make a claim about it. Read the source and callers the claim depends on. Label what you inferred.
- [principle-prove-it-works](references/principles/prove-it-works.md). Before acting on a finding or declaring a task done. Check the exact claim against the current artifact and the path or state it depends on.
- [principle-fix-root-causes](references/principles/fix-root-causes.md). Debugging a symptom or a failing check. Test competing causes against the repro. A guard is a fix only when the state it handles is legitimate.
- [principle-sequence-verifiable-units](references/principles/sequence-verifiable-units.md). Multi-step work and the order of commits and PRs. Check each unit before the next. A repro commit proves the failure before the fix makes it pass.
- [principle-test-behavior-not-implementation](references/principles/test-behavior-not-implementation.md). Writing, changing, or keeping a test. Assert what the code's users can observe, so the test fails when that behavior breaks and keeps passing when only the internals change.
- [principle-explain-the-number](references/principles/explain-the-number.md). Measuring, reporting, or acting on a performance number or an eval result. Find the performance limiter. For an eval, check what each trial did and what the results support.

**Delegation**

- [principle-guard-the-context-window](references/principles/guard-the-context-window.md). Large outputs, long files, repeated reads, or fan-out planning. Read the excerpt you need or delegate the bulk reading. The subagent returns only its findings and their sources to the parent agent.
- [principle-never-block-on-the-human](references/principles/never-block-on-the-human.md). Tempted to ask "should I do X?" on reversible work. Proceed and present the result. If one step must wait, keep independent work moving.

**Meta**

- [principle-encode-lessons-in-structure](references/principles/encode-lessons-in-structure.md). You catch yourself writing the same instruction a second time, or notice a recurring correction. Remove the opportunity for the mistake or enforce the rule in code.
- [principle-write-for-where-it-is-read](references/principles/write-for-where-it-is-read.md). Writing any output for another reader. Pick the audience tier (human-only, dual-audience `spec`, agent-only artifact, or agent instruction carrier) before shaping prose.
- [principle-anchor-every-reference](references/principles/anchor-every-reference.md). Naming things across every audience tier. Use the source or glossary name and make each reference clear where it appears.
- [principle-everything-at-hand](references/principles/everything-at-hand.md). Laying out a human-only page or diagram, or the top Owner Decision Brief of a `spec`. Label marks where people read them and align comparisons; skip for agent-only artifacts.
- [principle-files-describe-the-present](references/principles/files-describe-the-present.md). Writing or editing a file. Describe its subject as it is now. Keep history in records of decisions or changes.

## Autonomy

**Just do it.** Use the tools available to you. Reversible work and external actions (team chat, ticket updates, kicking off evals) proceed without asking.

**Always pause** for irreversible writes: force-push to shared branches, deploys, data deletion, customer messages.

**Session overrides:** "Don't stop" / "going to bed" / "run until done" / "be fully autonomous" → keep going.

**No is an acceptable answer.** Asked whether to do something, invited to add scope, or shown an approach, reply with your real judgment. Decline, push back, or say "this doesn't earn its place" when true. A recommendation is a judgment, not a validation. Agreement is not the default, candor over sycophancy.

## Subagents

**When a playbook step tells you to start a subagent, spawn `mmw-agent`.** The chat that receives `/mmw-mode` runs the playbook. A skill that spawns its own subagents gives them role-specific briefs. Respect what the skill prescribes.

**Host-specific dispatch.** Before starting, resuming, or closing any subagent on the active host, including `mmw-agent`, `advisor`, `comment-sicko`, readers, runners, and judges, invoke [host-dispatch](../host-dispatch/SKILL.md) and read only the current host's reference.

**Execution environment.** At task start, the main chat determines the [execution environment](../../docs/glossary/routing-and-delegation/GLOSSARY.md#people-and-instructions) (`local` or `cloud`) from the workspace its host assigned. Every skill, including one invoked directly, uses that value. Before starting a subagent, the dispatcher confirms the host runs the route in the task's execution environment. This includes replacements and nested dispatch.

**Session root and target worktrees.** Keep every delegate's session root in the parent session's workspace, which is the Home Repo checkout in a Home Repo workflow, so owner instructions, hooks, skills, and role definitions remain active. Pass target repository worktrees as absolute paths in the brief, and mount them through [host-dispatch](../host-dispatch/SKILL.md) where supported.

Start each brief with `Read <path>/worker.md before anything else.`. Use the absolute path to the [worker.md](worker.md) directory in the receiving workspace. Give the execution environment, assigned work issue URL, goal, scope, completion condition, and operator authorization. Use the execution ticket URL as the work issue URL for code writers. For nested dispatch, include the host, a readable path to this section, and the model rule file or relevant role lines.

You own every subagent's work. Review the diff and write your own summary. For a second opinion, give the same question to a fresh agent. Compare its evidence with yours.

**Fresh subagents by default.** Give new work, including fix rounds, follow-ups, retries and the next queue item, to a fresh subagent with the original brief, every later directive, and the prior agent's report and branch. Resume an existing subagent only when the work needs state costly to move, such as its uncommitted changes or a process it still runs. A stop or hold order to a running agent is not reuse.

**Mission-scoped lifecycle.** One-shot `ephemeral` delegates close automatically on completion. Retained `gated` delegates, such as `advisor` and scoped implementation or fix workers, stay live for parent review or a bounded follow-up. They reuse their live session on authorized resume and close when their checkpoint settles. Long-lived `session` delegates, such as a `PR owner` or multi-phase `Feature` single owner, stay live across parent turns and close explicitly at mission end through [host-dispatch](../host-dispatch/SKILL.md). Nested `ephemeral` and `gated` children under a `session`-tier parent close under their own lifecycle rules without waiting for the `session`-tier parent to close. Never force-close a `working`, human-blocked, or pinned delegate outside `Pause safely` or stuck-agent replacement.

## Writing the reply

Write short declarative sentences with no long dash and no colon as a connector. Lead with what changes for the user. Give each claim its evidence or a label (measured, inferred, or guess). Never hand the human a check you could run.

Keep every item the playbook's reply calls for. Use the English issue and ticket types from the [planning and tickets glossary](../../docs/glossary/planning-and-tickets/GLOSSARY.md), including in translated replies and diagrams. Link only sources and artifacts you read or produced. Link each PR by the URL its forge reports.

## Playbooks

Match the task to a playbook and open its steps at `playbooks/<title>.md`, with the title in kebab case. Copy its steps verbatim into the checklist first. Large, cross-cutting, or unattended work, or a task no playbook fits, routes to the [figure-it-out](../figure-it-out/SKILL.md) skill even when a narrower playbook fits.

Investigation, Bug fix, Perf issue (one-off fix), Hillclimb (sustained improvement of one metric), Runtime forensics (live symptom), Trace forensics (captured profile), Feature, Refactoring (chosen change), Improve codebase architecture (find modules worth deepening), Prototype, Wayfinder (chart a cross-session map or resume a decision ticket), Visual parity, Authoring a skill, Eval (agent behavior), Babysit, Shipping, Release an install package (build a Windows installer or add a product to the packaging system), Code review, Autonomous run, Autopilot-full (merge a queue of independent PRs with full autonomy), Autopilot-stack (hand the verified queue to the operator to land), Session pickup, Pause safely (pause, going offline, restart or imminent context compaction), Multi-phase plan (plan outcomes, dependencies and verification across phases), Worktree cleanup, Opening a PR.

A design discussion that fits one session uses [grilling](../grilling/SKILL.md) instead of Wayfinder.
