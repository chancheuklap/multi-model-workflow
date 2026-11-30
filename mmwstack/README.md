# mmwstack

i'm [poteto](https://x.com/poteto). i'm not a president or ceo, but i've worked with millions of lines of code at Meta, Netflix, and Cursor. i'm also on the react core team where i help build and maintain react compiler.

there's a growing sense that ai writes too much slop code. i agree. i don't want to ship like a team of twenty slop artists. throughput without quality is not a goal i aspire to. if you want to go fast, go deep first. 

**mmwstack is my answer.** these are the same skills i use every day to ship high quality code at Cursor. the goal is not to maximize loc, in fact it's the opposite. mmwstack helps you write less, but higher quality code.

**mmwstack gives you fearless parallelism.** when you can go deep on one agent and trust it to write good, verifiable code, you can truly parallelize with confidence. start multiple agents up with [mmw-mode](skills/mmw-mode/SKILL.md) and trust that they'll apply rigorous engineering principles to their work.

each runner works independently. choose the same model for several seats or a different model for each. the coordinator compares what the agents produce.

fork it. improve it. make it yours. PRs are welcome! 

## install

use the local plugin installation available in your agent environment and select this copy of mmwstack. you can also start directly from [mmw-mode](./skills/mmw-mode/SKILL.md). keep the `skills/` and `agents/` directories together so the mode can find its playbooks, skills, and delegate role prompts. on Antigravity (AGY), install `skills/` only and dispatch via `scripts/agy-delegate --role` on the `1.00x` default agent. never create `.agents/agents/*.md` and never install mmwstack as an AGY plugin exposing `mmwstack/agents/`, because custom and plugin agents trigger 4x quota billing. `mmwstack/agents/*.md` remains the canonical role-prompt source across all hosts.

## get started

two steps:

1. [pick a reasoning budget and choose your models](./docs/guide/01-setup.md#pick-your-models) by editing `~/.agents/mmwstack-models.md` or running optional [setup-mmwstack](./skills/setup-mmwstack/SKILL.md).
2. use [mmw-mode](./skills/mmw-mode/SKILL.md) whenever you're doing anything that requires rigor.

new here? the [mmwstack guide](./docs/guide/README.md) walks you through a first real task, from setup and prompting through verification and overnight runs. stuck, or unsure which skill fits? ask [mmw-help](./skills/mmw-help/SKILL.md).

the [mmwstack glossary map](./docs/GLOSSARY-MAP.md) takes you to the vocabulary for the part of the run you're working on.

that's it. the other skills are situational, and the mode skill uses them for you as needed. a bundled skill written as `/name` means `skills/<name>/SKILL.md` in this copy. the mode uses the models you chose for code, prose, judgment, and review panels.

## usage

use [mmw-mode](./skills/mmw-mode/SKILL.md) at the start of a task. it opens or reuses a GitHub work issue, reads your request, picks from a set of playbooks, and runs the other skills as the steps need them.

### just use [mmw-mode](./skills/mmw-mode/SKILL.md)

this skill is the main shortcut. i use it whenever i need the agent to do rigorous engineering work. it comes with twenty-six playbooks:

```
/mmw-mode this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro
first, then fix and verify.
```

```
/mmw-mode i'm going to bed. land the stack even if ci flakes. i want everything merged by
morning.
```

<details>
<summary>the twenty-six playbooks</summary>

| playbook | for |
|---|---|
| [investigation](./skills/mmw-mode/playbooks/investigation.md) | a read-only question. how does x work, why was y built this way, are we sure. |
| [bug fix](./skills/mmw-mode/playbooks/bug-fix.md) | reproduce a defect, root-cause it, and fix with runtime evidence. |
| [perf](./skills/mmw-mode/playbooks/perf-issue.md) | trace a measured slowness and improve it against a baseline. |
| [hillclimb](./skills/mmw-mode/playbooks/hillclimb.md) | sustained, scientific improvement of one metric against a target, looping hypotheses with before/after measurement and one commit per accepted win. |
| [runtime forensics](./skills/mmw-mode/playbooks/runtime-forensics.md) | diagnose a live symptom (leak, idle-cpu spin, glitch) from instrumentation. |
| [trace forensics](./skills/mmw-mode/playbooks/trace-forensics.md) | diagnose a captured profiling artifact (cpuprofile, trace, spindump, heap snapshot). |
| [feature](./skills/mmw-mode/playbooks/feature.md) | new or changed behavior, built from a named data shape. |
| [refactoring](./skills/mmw-mode/playbooks/refactoring.md) | a behavior-preserving change to structure or shape. |
| [improve codebase architecture](./skills/mmw-mode/playbooks/improve-codebase-architecture.md) | find modules worth deepening, see the before/after report, and discuss one opportunity. |
| [prototype](./skills/mmw-mode/playbooks/prototype.md) | a throwaway sketch to make a design or behavioral decision cheaply, or to settle an empirical fork by observing it. |
| [wayfinder](./skills/mmw-mode/playbooks/wayfinder.md) | chart unresolved decisions across sessions on a GitHub map, or continue from a decision ticket. |
| [visual parity](./skills/mmw-mode/playbooks/visual-parity.md) | pixel-exact ui equivalence between two implementations. |
| [authoring a skill](./skills/mmw-mode/playbooks/authoring-a-skill.md) | writing or editing a SKILL.md. |
| [eval](./skills/mmw-mode/playbooks/eval.md) | test how a skill or prompt change affects agent behavior, blinded. |
| [babysit](./skills/mmw-mode/playbooks/babysit.md) | drive a pr or a stack to merge-ready: conflicts, review threads, ci. |
| [shipping](./skills/mmw-mode/playbooks/shipping.md) | independently verify a green stack (reusing valid verdicts), then land the contiguous verified run bottom-up on github with `gh pr merge --merge`. |
| [release an install package](./skills/mmw-mode/playbooks/release-an-install-package.md) | build a windows install package from the current branch for each product the change touched, then hand the operator an install test. |
| [code review](./skills/mmw-mode/playbooks/code-review.md) | one review of a finished project branch on three axes, one fix pass, and pre-merge verification and glossary upkeep. |
| [autonomous run](./skills/mmw-mode/playbooks/autonomous-run.md) | drive a long task to completion without stopping. |
| [autopilot-full](./skills/mmw-mode/playbooks/autopilot-full.md) | run independent prs to merged with one owner per pr. an independent verifier checks each code-ready head, and every later change to the patch gets a fresh check. |
| [autopilot-stack](./skills/mmw-mode/playbooks/autopilot-stack.md) | autopilot-full without the merge. build and verify prs for the operator to review and land, stacking a pr only on a pr it builds on. |
| [session pickup](./skills/mmw-mode/playbooks/session-pickup.md) | resume or take over a prior agent's in-flight work. |
| [pause safely](./skills/mmw-mode/playbooks/pause-safely.md) | suspend in-flight work cleanly so it can be resumed later. |
| [multi-phase plan](./skills/mmw-mode/playbooks/multi-phase-plan.md) | plan outcomes, dependencies, and verification across phases. |
| [worktree cleanup](./skills/mmw-mode/playbooks/worktree-cleanup.md) | reclaim disk by pruning merged or abandoned worktrees, safety-gated. |
| [opening a pr](./skills/mmw-mode/playbooks/opening-a-pr.md) | open a ready pr from small ordered commits with a conventional commits title and a briefing-style body. invoked at the end of every other playbook. |

</details>



when invoked it:

1. matches your task to a [playbook](./skills/mmw-mode/playbooks/) and opens a todo list whose first items are its steps, copied in verbatim.
2. routes to the other skills as the steps fire.
3. writes unslopped replies framed for the consumer and the maintainer.

the full rules and playbooks live in [mmw-mode](./skills/mmw-mode/SKILL.md).

to keep [mmw-mode](./skills/mmw-mode/SKILL.md) active across turns, use the session's persistent instructions if available, or name the mode when you start a task. for unattended work, give the agent a checkable finish condition and a way to wake up and check it.

## skills

[mmw-mode](./skills/mmw-mode/SKILL.md) runs most of these for you when a step needs them ([why](skills/why/SKILL.md), [architect](skills/architect/SKILL.md), [arena](skills/arena/SKILL.md), [code-review](skills/code-review/SKILL.md), [unslop](skills/unslop/SKILL.md), [no-comments](skills/no-comments/SKILL.md), [technical-writing](skills/technical-writing/SKILL.md), [write-tests](skills/write-tests/SKILL.md), and the principles). the table below is for when you want one directly:

```
/how do we cancel runs? do we have an n+1 when we look up every run to cancel?
```

<details>
<summary>all skills</summary>

| skill | use it when |
|---|---|
| [mmw-mode](./skills/mmw-mode/SKILL.md) | default entry point for any non-trivial task. |
| [setup-mmwstack](./skills/setup-mmwstack/SKILL.md) | optional interactive setup to detect available models, pick a reasoning budget, and save per-role assignments to `~/.agents/mmwstack-models.md`. |
| [mmw-help](./skills/mmw-help/SKILL.md) | you're new to mmwstack, or unsure which skill, playbook, or principle fits. finds out what you're trying to do, answers that part, and hands you a prompt to type. run it with `/mmw-help`. |
| [sharpen](./skills/sharpen/SKILL.md) | you want a prompt made deeper, not bigger, before you send it: what a top professional would do that you didn't ask for, the raw material they'd start from, their methods and tools, and an outside check that the result is right. hands back the rewritten prompt, which asks the agent to prototype any choice an experiment can settle and leaves product and preference choices to you. doesn't do the task. run it with `/sharpen`. |
| [reframe](./skills/reframe/SKILL.md) | you can't name what you're building, so you can't ask an agent for it clearly. starts from your files and your own words. if they could describe more than one problem, it lists the two or three it could be, with the sign that tells each apart, and picks the likeliest. then it gives 8 to 12 expert terms ranked by how much they'd change what you build, each tied to the part of your description it names and to a real project whose link it checked. borrows terms from 2 or 3 neighboring fields that solved the same problem under other names, says where each analogy breaks, then rewrites your description with the new words. run it with `/reframe`. |
| [how](./skills/how/SKILL.md) | you want a walkthrough of how a subsystem works. |
| [why](./skills/why/SKILL.md) | you want to know why something was built this way. answers from the record, not the code: the commits and pr discussions that introduced it and each later change, and other sources when that trail is thin. cites what the authors wrote, marks its own inferences, and says what the record does not answer. |
| [recall](./skills/recall/SKILL.md) | you're starting or resuming work and want your recent context on a topic rebuilt from your own chat history and the shared record, handed back as a tight current-state brief. |
| [ketchup](./skills/ketchup/SKILL.md) | you want what changed in this chat since your last message, in plain words and small visuals, with every item waiting on you listed and decidable from the reply alone, even when that makes the reply long. |
| [ketchup-video](./skills/ketchup-video/SKILL.md) | you want the [ketchup](skills/ketchup/SKILL.md) catch-up as a short subtitled video of slides, with the calls waiting on you as text under it. |
| [blast-radius](./skills/blast-radius/SKILL.md) | you have a small-looking change and want to know what else it could break, with the one fact it's safe because of proven by running code, not asserted. |
| [architect](./skills/architect/SKILL.md) | you're about to write code that crosses a function boundary and want the caller's usage, types, and module shape settled first. |
| [codebase-dic](./skills/codebase-dic/SKILL.md) | look up the shared vocabulary for deep modules, dependency seams, and tests at the interface. |
| [arena](./skills/arena/SKILL.md) | you want two parallel attempts at the same thing, then to grab the best parts of each. |
| [advisor](./skills/advisor/SKILL.md) | you want an independent advisor's verdict before a major decision or when the agent is stuck. ask once, or say `advisor on` to consult it at those points for the conversation. |
| [code-review](./skills/code-review/SKILL.md) | a project branch is finished and you want one review of it on three axes: standards, spec and tests. the code review playbook repairs once and stops. |
| [automate-me](./skills/automate-me/SKILL.md) | you want your own `-mode` skill, drafted from how you've actually worked. |
| [make-bot-ui](./skills/make-bot-ui/SKILL.md) | you want a page or dashboard whose buttons wake a Grok Bot over a webhook, including the sender-key handoff and Tailscale. |
| [grilling](./skills/grilling/SKILL.md) | interview the operator across a design tree in whole-frontier rounds, and update the project's glossary and ADRs inline with [domain-modeling](./skills/domain-modeling/SKILL.md). |
| [domain-modeling](./skills/domain-modeling/SKILL.md) | sharpen the project's terms and record settled meanings and architectural decisions. |
| [research](./skills/research/SKILL.md) | investigate a question against primary sources and return a cited report. |
| [to-spec](./skills/to-spec/SKILL.md) | turn an existing discussion or map into a spec on its GitHub work issue. |
| [to-tickets](./skills/to-tickets/SKILL.md) | open or update a GitHub work issue, or split agreed scope into independently verifiable tickets. |
| [ambiguity-scan](./skills/ambiguity-scan/SKILL.md) | review a draft spec, plan, or execution ticket batch once with a fresh read-only reviewer before implementation. |
| [big-pics-little-words](./skills/big-pics-little-words/SKILL.md) | default entry for standalone HTML artifacts and visual explanations (diagrams, plans, reports, explainers, wireframes, mockups, prototypes); delegates to [html](./skills/html/SKILL.md) and its specialists. |
| [html](./skills/html/SKILL.md) | build engine and specialist router invoked via [big-pics-little-words](./skills/big-pics-little-words/SKILL.md) or specialized skills. routes to [html-wireframe](./skills/html-wireframe/SKILL.md), [html-prototype](./skills/html-prototype/SKILL.md), [html-plan](./skills/html-plan/SKILL.md), or [html-diagram](./skills/html-diagram/SKILL.md). |
| [design-artifact](./skills/design-artifact/SKILL.md) | choose the visual direction of an HTML artifact. |
| [correct](./skills/correct/SKILL.md) | stop agents from repeating mistakes in a repo, run a session retro, or reflect durable learnings into existing skills. routes repository environment fixes (architecture, types, lint, ci, tests, standards, navigation, tooling) and skill edits through one enforcement ladder. |
| [teach](./skills/teach/SKILL.md) | you want to actually understand a change or subsystem, not just have it summarized. runs how + why and weaves one plain explanation, built up diagram by diagram. |
| [write-tests](./skills/write-tests/SKILL.md) | you are landing code and want its tests written well. failing test first for a specified behavior or a cheap bug regression, and a green run before and after a behavior-preserving move. |
| [benchmark-checklist](./skills/benchmark-checklist/SKILL.md) | you ran a benchmark or measured a speedup or regression. vets the number (limiter, tuning, errors, repeat runs, end-to-end relevance) before you report or act on it. |
| [no-comments](./skills/no-comments/SKILL.md) | strip comments before review; spawns Comment Sicko, fixes accepted findings, offers encodings for claimed constraints. |
| [typescript-best-practices](./skills/typescript-best-practices/SKILL.md) | you're reading or editing typescript. grounds the type-system-discipline principle in syntax. |
| [figure-it-out](./skills/figure-it-out/SKILL.md) | no bundled playbook fits. designs a rigorous, auditable playbook for the task. |
| [show-me-your-work](./skills/show-me-your-work/SKILL.md) | you want a reviewable decision trail. logs decisions to a tsv you can commit. |
| [create-verification-skill](./skills/create-verification-skill/SKILL.md) | your project has no scripted way to prove app behavior. generates a project-local verify skill with a feature map, for any language or platform. |
| [maintain-verification-skill](./skills/maintain-verification-skill/SKILL.md) | your verify skill's feature map has drifted from the app. source wave + one live pass, at most one PR of proven corrections. |
| [verify-this](./skills/verify-this/SKILL.md) | verify a claim with fresh local evidence when no project-local `verify-<app>` skill covers the target app and surface. |
| [repo-checks](./skills/repo-checks/SKILL.md) | install repository checks, maintain slow or flaky checks from run records, and fix Doctor selection misses. |
| [create-formal-verification-skill](./skills/create-formal-verification-skill/SKILL.md) | tests can't reach the case that breaks a race, retry, state machine, parser, or unsafe code. verifies one property with the tool that fits and generates a project-local skill (`formal-verify-<area>` by default) to recheck it on every change. |
| [maintain-formal-verification-skill](./skills/maintain-formal-verification-skill/SKILL.md) | code your formal verification covers has changed since it was last checked. updates the model, harness, or properties to match the code, reruns, and says whether each failure is drift in the verification or a bug in the code. |
| [exe-release](./skills/exe-release/SKILL.md) | you need a windows install package for an electron shell plus a compiled python backend. holds the release engine, the release manifest format, and the scripts the release an install package playbook drives. |
| [statechart](./skills/statechart/SKILL.md) | someone who owns the behavior needs to see it, not read a spec. checks a tla+ model, draws what the user sees as a mermaid statechart, marks each state that breaks a rule, and gives the shortest path to each one. |
| [unslop](./skills/unslop/SKILL.md) | you're cleaning up writing. removes AI tells. |
| [bro](./skills/bro/SKILL.md) | you want the agent to restate your goal, then restate its last message in plain words. say what you need and it hands off to [ketchup](./skills/ketchup/SKILL.md), [ketchup-video](./skills/ketchup-video/SKILL.md), [recall](./skills/recall/SKILL.md), [teach](./skills/teach/SKILL.md), [big-pics-little-words](./skills/big-pics-little-words/SKILL.md), [reframe](./skills/reframe/SKILL.md), or [sharpen](./skills/sharpen/SKILL.md). |
| [technical-writing](./skills/technical-writing/SKILL.md) | layered doc standard (Diátaxis + Google developer style + STE + Global English) for docs, RFCs, readmes, PR descriptions, commit messages. |
| [writing-for-agents](./skills/writing-for-agents/SKILL.md) | you're creating or editing a document an agent reads: a skill, an `AGENTS.md` or `CLAUDE.md`, or a doc reached by a pointer. |
| [wizard](./skills/wizard/SKILL.md) | a procedure only a person can do (provisioning, credentials, CI secrets, a third-party dashboard, a one-off cutover) and you want a bash script that walks them through it stage by stage and writes each value where it belongs. |

</details>



### examples

mostly i type [mmw-mode](./skills/mmw-mode/SKILL.md) at the start of a task and let it route to a playbook. the other skills fire as the steps need them. a few i reach for directly.


<details>
<summary>all the examples</summary>

```
bug fix:           /mmw-mode this pr has a subtle bug where the scroll drifts every 750ms even
                   when idle. repro first, then fix and verify.
perf:              /mmw-mode a big list takes a second or two to load even though we virtualize.
                   run a cpu trace and tell me why.
feature:           /mmw-mode build a small feature behind a feature flag. verify it really works.
prototype:         /mmw-mode build two prototypes of the markdown renderer so we can compare.
                   spawn an agent for each.
multi-phase:       /mmw-mode open source these skills as a plugin. nothing internal leaks, work
                   in a temp dir, show me the dependency graph first.
overnight run:     /mmw-mode i'm going to bed. land the stack even if ci flakes. i want
                   everything merged by morning.
babysit:           /mmw-mode check on pr 123. anything outstanding?
visual parity:     /mmw-mode the row spacing is too tall when this flag is on. the second image
                   is correct. repro and fix until it matches.
figure it out:     /mmw-mode i'm stepping away. migrate every caller from the synchronous store
                   to the new async one, keeping behavior identical. i want to trust it was done
                   right when i'm back.
how:               /how do we cancel runs? do we have an n+1 when we look up every run to cancel?
why:               /why is this feature flag not on yet?
architect:         design this instrumentation to be high signal with no false positives. /architect
                   this first.
arena:             /arena take my prompt to the arena verbatim. i want to compare their proposals
                   with yours.
code-review:       /code-review project/billing
write-tests:       /write-tests implement
unslop:            can we unslop and tighten the new changes?
correct:           /correct retro on this session. capture durable lessons in skills or repo checks.
show-me-your-work: /show-me-your-work keep a decision trail i can review when i'm back.
automate-me:       /automate-me
help:              /mmw-help which skill should i use to review this branch?
```

</details>

## the `mmw-agent` and Comment Sicko subagents

[mmw-mode](./skills/mmw-mode/SKILL.md) runs in the chat that receives it. that chat owns the playbook, the todo list, and the work it delegates.

mmwstack also ships the [`mmw-agent` role](./agents/mmw-agent.md) for delegates the main chat spawns inside a playbook step. it reads [mmw-mode](skills/mmw-mode/SKILL.md) in full, including its inline principles index, before doing any work. a worker without that role does not get those instructions. do not spawn `mmw-agent` to run the playbook itself.

when a playbook calls a skill, that skill assigns its own workers the roles it needs.

mmwstack also ships [Comment Sicko](./agents/comment-sicko.md), a comment reviewer. usually invoke it through [no-comments](./skills/no-comments/SKILL.md), not directly.

## principles

thirty-two short skills, one principle each. [mmw-mode](skills/mmw-mode/SKILL.md) indexes them inline and reads that index at task start. the standalone files are there so other skills can reference a principle by name, and so the index can point at the full rule for each.

<details>
<summary>all thirty-two principles</summary>

| principle | group | rule |
|---|---|---|
| [principle-laziness-protocol](./skills/mmw-mode/references/principles/laziness-protocol.md) | core | Bias toward deletion and the smallest change that solves the problem. |
| [principle-foundational-thinking](./skills/mmw-mode/references/principles/foundational-thinking.md) | core | Apply before writing logic: choosing core types and data structures, sequencing scaffold-vs-feature work, asking what concurrent actors share. Get the data structures right so downstream code becomes obvious. |
| [principle-first-principles-thinking](./skills/mmw-mode/references/principles/first-principles-thinking.md) | core | Hold the goal fixed while testing the assumptions, implicit constants, and decidability behind an open approach before refining it. |
| [principle-redesign-from-first-principles](./skills/mmw-mode/references/principles/redesign-from-first-principles.md) | core | Redesign as if the requirement had been a foundational assumption from day one, instead of bolting it on. |
| [principle-baseline-is-the-contract](./skills/mmw-mode/references/principles/baseline-is-the-contract.md) | core | Build from the values, wording, and behavior the decision fixed. A prototype binds the question it settled. |
| [principle-attack-the-premise](./skills/mmw-mode/references/principles/attack-the-premise.md) | core | Test the shared premise after repeated failed fixes, and step up the escalation ladder when patches or rules stop converging. |
| [principle-subtract-before-you-add](./skills/mmw-mode/references/principles/subtract-before-you-add.md) | core | Remove dead weight first. Name the observed failure or requirement that calls for a new guard. |
| [principle-minimize-reader-load](./skills/mmw-mode/references/principles/minimize-reader-load.md) | core | Collapse layers that cost more than they save and shrink mutable scope. A helper should earn its place in the caller. |
| [principle-outcome-oriented-execution](./skills/mmw-mode/references/principles/outcome-oriented-execution.md) | core | Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code. |
| [principle-experience-first](./skills/mmw-mode/references/principles/experience-first.md) | core | Choose user delight over implementation convenience; ship fewer polished features over more rough ones. |
| [principle-start-from-what-exists](./skills/mmw-mode/references/principles/start-from-what-exists.md) | core | Look for working implementations before choosing whether to reuse, extend, or build. |
| [principle-exhaust-the-design-space](./skills/mmw-mode/references/principles/exhaust-the-design-space.md) | core | Build 2-3 competing prototypes and compare side by side before committing. |
| [principle-build-the-lever](./skills/mmw-mode/references/principles/build-the-lever.md) | core | Apply to any non-trivial work, not just bulk work: edits, migrations, analyses, checks. Build the tool that does it or proves it (codemod, script, generator, or a skill your subagents follow) instead of working by hand. The tool is the artifact a reviewer can rerun. |
| [principle-model-the-domain](./skills/mmw-mode/references/principles/model-the-domain.md) | architecture | Encode the domain in a structure instead of scattered conditionals. |
| [principle-boundary-discipline](./skills/mmw-mode/references/principles/boundary-discipline.md) | architecture | Validate at the boundary and trust internal types. Catch errors where the code can recover or translate them. |
| [principle-type-system-discipline](./skills/mmw-mode/references/principles/type-system-discipline.md) | architecture | Make illegal states unrepresentable, brand semantic primitives, parse external data at boundaries, exhaust variants, derive from authoritative schemas. |
| [principle-make-operations-idempotent](./skills/mmw-mode/references/principles/make-operations-idempotent.md) | architecture | Converge to the same end state regardless of partial prior runs. |
| [principle-migrate-callers-then-delete-legacy-apis](./skills/mmw-mode/references/principles/migrate-callers-then-delete-legacy-apis.md) | architecture | Migrate callers and delete the old API in the same wave instead of preserving compatibility layers. |
| [principle-separate-before-serializing-shared-state](./skills/mmw-mode/references/principles/separate-before-serializing-shared-state.md) | architecture | Eliminate the sharing first; serialize structurally only when one shared writer is a real invariant. |
| [principle-read-before-you-conclude](./skills/mmw-mode/references/principles/read-before-you-conclude.md) | verification | Read the source and callers a claim or edit depends on, and label what you inferred. |
| [principle-prove-it-works](./skills/mmw-mode/references/principles/prove-it-works.md) | verification | Before acting on a finding or declaring work done, check the claim against the current artifact and the path or state it depends on. |
| [principle-fix-root-causes](./skills/mmw-mode/references/principles/fix-root-causes.md) | verification | Test competing causes against the reproduction. Trace a failing check to the implementation or the check itself. |
| [principle-sequence-verifiable-units](./skills/mmw-mode/references/principles/sequence-verifiable-units.md) | verification | Check each unit before the next. A repro commit proves the expected failure and the fix proves the pass. |
| [principle-test-behavior-not-implementation](./skills/mmw-mode/references/principles/test-behavior-not-implementation.md) | verification | Apply when you write, change, or keep a test. Assert what the code's users can observe, so the test fails when that behavior breaks and keeps passing when only the internals change. |
| [principle-explain-the-number](./skills/mmw-mode/references/principles/explain-the-number.md) | verification | Find the limiter for a performance number. For an eval, check what each trial did and how far the claim holds. |
| [principle-guard-the-context-window](./skills/mmw-mode/references/principles/guard-the-context-window.md) | delegation | Read the excerpt you need or delegate the bulk reading. A subagent returns only its findings and their sources to its parent agent. |
| [principle-never-block-on-the-human](./skills/mmw-mode/references/principles/never-block-on-the-human.md) | delegation | Make reversible engineering decisions and continue independent work while a required decision waits. |
| [principle-encode-lessons-in-structure](./skills/mmw-mode/references/principles/encode-lessons-in-structure.md) | meta | Remove the opportunity for a recurring mistake, or enforce the rule where it occurs. |
| [principle-write-for-where-it-is-read](./skills/mmw-mode/references/principles/write-for-where-it-is-read.md) | meta | Write for the recipient, the task, and the context they will have when the work reaches them. |
| [principle-anchor-every-reference](./skills/mmw-mode/references/principles/anchor-every-reference.md) | meta | Give each reference its source or glossary name and enough context to identify it where it appears. |
| [principle-everything-at-hand](./skills/mmw-mode/references/principles/everything-at-hand.md) | meta | Label marks where people read them and keep the views they need to compare together at the same scale. |
| [principle-files-describe-the-present](./skills/mmw-mode/references/principles/files-describe-the-present.md) | meta | Describe what is true now. Record changes in the files whose subject is the change. |

</details>

## bundled skill dependencies

Each link opens the instructions bundled with this copy.

- From [Cursor Team Kit](https://github.com/cursor/plugins/tree/5866df557357d005b3c0c9d3da0d9e739b4bdde3/cursor-team-kit), [control-cli](./skills/control-cli/SKILL.md) drives CLIs and TUIs, [control-ui](./skills/control-ui/SKILL.md) drives browser and Electron UIs, and [deslop](./skills/deslop/SKILL.md) cleans the diff before commit. [Team Kit license](./licenses/cursor-team-kit.txt)
- From [Cursor's advisor plugin](https://github.com/cursor/plugins/tree/93b00b89ef425a9c1bac0d0b317dfc49c930ac99/advisor), [advisor](./skills/advisor/SKILL.md) takes its checkpoints, brief template and response format. The plugin's hooks, state files and manifest are left out. [Advisor license](./licenses/cursor-advisor.txt)
- [Wayfinder](./skills/mmw-mode/playbooks/wayfinder.md), [Improve codebase architecture](./skills/mmw-mode/playbooks/improve-codebase-architecture.md), [codebase-dic](./skills/codebase-dic/SKILL.md), the [Prototype methods](./skills/mmw-mode/playbooks/prototype.md), [grilling](./skills/grilling/SKILL.md), [domain-modeling](./skills/domain-modeling/SKILL.md), [research](./skills/research/SKILL.md), [to-spec](./skills/to-spec/SKILL.md), [to-tickets](./skills/to-tickets/SKILL.md), [writing-for-agents](./skills/writing-for-agents/SKILL.md) and [wizard](./skills/wizard/SKILL.md) adapt Matt Pocock's skills. [Matt Pocock skills license](./licenses/mattpocock-skills.txt)
- The [PR visuals](./skills/mmw-mode/references/opening-a-pr/visuals.md) in the [Opening a PR playbook](./skills/mmw-mode/playbooks/opening-a-pr.md) adapt Matt Pocock's `pr` skill. Its menu of visuals comes from Dex Horthy's `show-me` skill. [Matt Pocock skills license](./licenses/mattpocock-skills.txt)
- From Cursor's built-in skills, [create-skill](./skills/create-skill/SKILL.md) authors skills.
- [ketchup](./skills/ketchup/SKILL.md) uses [html](./skills/html/SKILL.md) for charts, and [big-pics-little-words](./skills/big-pics-little-words/SKILL.md) uses it for visual explanations when requested. [Plannotator license](./skills/html/LICENSE)
- From [Google Gemini demolab](https://github.com/google-gemini/demolab/blob/main/skills/deep-research/SKILL.md), [research](./skills/research/SKILL.md) adapts the `deep-research` 5-step workflow (Apache-2.0).

Overnight runs need a watcher or timer that can wake the agent. Inside [mmw-mode](skills/mmw-mode/SKILL.md), PR-status requests go to the [Babysit playbook](./skills/mmw-mode/playbooks/babysit.md). For app verification, use the project's `verify-<app>` for the target surface. Use [verify-this](./skills/verify-this/SKILL.md) only when no project verification skill matches. Whenever a change touches `covered code` or guarded state, invoke every matching project `formal verification skill` (`formal-verify-<area>` or a differently named skill covering that area) alongside `verify-<app>` in daily delivery and independent PR verification, keeping the model, formal verification harness, and coverage record in sync per [maintain-formal-verification-skill](./skills/maintain-formal-verification-skill/SKILL.md).

## when do i need a spec, a plan, or tickets?

ask for [Wayfinder](./skills/mmw-mode/playbooks/wayfinder.md) to chart a direction across sessions or resume from its map or a decision ticket. once the questions are settled, give the map to [to-spec](./skills/to-spec/SKILL.md) to write the spec.

use [to-spec](./skills/to-spec/SKILL.md) to record the agreed behavior. [multi-phase plan](./skills/mmw-mode/playbooks/multi-phase-plan.md) describes what each phase should achieve, what it depends on, and how to verify it. [to-tickets](./skills/to-tickets/SKILL.md#split) splits that plan into independently assignable tickets with acceptance criteria and direct blockers. you can also request tickets directly from an agreed spec.

for a standalone problem with one outcome, reuse the original issue as the ticket. the spec issue is the direct parent of the plan issue and each execution ticket. each ticket drawn from the plan links to it. once you authorize execution, the agent writing the code receives its ticket. each code ticket gets its own PR. the PR links to the ticket, and the ticket records the PR URL. the [issue template](./skills/to-tickets/SKILL.md#issue-template) covers the first report through the verified result.

## make it yours

[mmw-mode](skills/mmw-mode/SKILL.md) is my style. you may not want exactly that.

type [automate-me](./skills/automate-me/SKILL.md). it mines your recent transcripts, drafts a `<your-name>-mode` skill from how you've actually worked, and routes through mmwstack underneath. you keep mmwstack as the base and end up with your own routing skill alongside [mmw-mode](skills/mmw-mode/SKILL.md).

models are configurable too. the current host's section in the user-level rule maps each role (code, judgment, the review panels) to a model. skills read it when assigning those roles.

change a role or your reasoning budget by editing `~/.agents/mmwstack-models.md` (or your own rule file), or by rerunning optional [setup-mmwstack](./skills/setup-mmwstack/SKILL.md). the rule applies to new sessions.

## automations

mmwstack also ships a dormant [benny automation pack](./automations/benny/). benny triages slack issue reports, then reproduces and fixes confirmed bugs with real ui evidence. its files are not registered as slash skills.

to set it up, give your agent [`FOR_AGENTS.md`](./automations/benny/FOR_AGENTS.md). setup copies the pack into the target repository at `.cursor/automations/benny/`, enables mmwstack there for shared skills, and keeps user configuration outside the copied pack. the deployment target is Cursor Automations.

## license

MIT
