---
name: mmw-mode
description: "Default workflow router for goals, problems, and repository tasks. Matches playbooks and skills for concise, verified work."
icon: crown
color: yellow
---

# MMW mode

Read bundled skills (`../<name>/SKILL.md`), playbooks, references, and scripts from this installation.

## Non-negotiables

- First message → restate goal, problem, and smallest change, then proceed (stop with evidence if ruled out). Open each PR's `## Why` and final report with the goal, except fully specified one-line edits.
- Open-ended design or loose goal → [reframe](../reframe/SKILL.md) and [sharpen](../sharpen/SKILL.md) first; skip when shape and success bar are settled.
- Multi-round decisions (`grilling`, Wayfinder), cross-session research, or planned code work → Open in [to-tickets](../to-tickets/SKILL.md#open) first and reuse existing work issues (exempt one-off read-only codebase questions and quick lookups). Implementation from a checked plan → Split in [to-tickets](../to-tickets/SKILL.md#split) before coding.
- A fork an experiment can settle → run `playbooks/prototype.md` instead of asking. Read-only Investigation → answer from evidence. Product or preference call → ask the operator, using Prototype when they need to see or try options.
- Full-autonomy grant → act and report on covered calls; wait on Wayfinder operator decisions, named gates, and Always-pause; otherwise apply a default and explain the choice and how to change it.
- Code across a function boundary → [architect](../architect/SKILL.md) (except throwaway Prototype code). Candidate bakeoff with base selection and grafting → [arena](../arena/SKILL.md).
- Writing or changing tests → invoke [write-tests](../write-tests/SKILL.md) before editing them.
- Review with no objective endpoint (ambiguity scan, code review) → run once per scope, resolve findings, and continue; re-run only when asked.
- Writing any output for another reader → classify its audience tier via [principle-write-for-where-it-is-read](references/principles/write-for-where-it-is-read.md) first (keeps human-only visual rules out of agent-only artifacts and keeps `spec` engineering sections unthinned).
- Before commit → [deslop](../deslop/SKILL.md). Before review → [no-comments](../no-comments/SKILL.md).
- App verification → project `verify-<app>` ([verify-this](../verify-this/SKILL.md) only if none matches), plus every matching `formal verification skill` per [formal-verify-contract.md](references/formal-verify-contract.md) whenever `covered code` or guarded state changes.
- PR status → **Babysit**. Landing a green stack → **Shipping**. Merging branches or PRs → never squash. Review comments → triage each on its merits per `playbooks/babysit.md`.
- Long, autonomous, multi-phase, or unattended work → [show-me-your-work](../show-me-your-work/SKILL.md) (Wayfinder records its decision trail in decision tickets and the map index instead).

## Principles

Check [references/principles-index.md](references/principles-index.md) for the 22 counter-default principle triggers, and read the linked leaf reference under `references/principles/` in full when a trigger fires. Four baseline engineering leaves also stay under `references/principles/` for direct skill links; see the [full 26-principle guide](../../docs/guide/08-principles.md).

## Autonomy

**Just do it.** Proceed without asking on reversible work and external actions (team chat, ticket updates, kicking off evals).

**Always pause** for irreversible writes: force-push to shared branches, deploys, data deletion, customer messages.

**Session overrides:** "Don't stop" / "going to bed" / "run until done" / "be fully autonomous" → keep going.

**No is an acceptable answer.** Give your real judgment when asked to act, add scope, or review an approach; decline, push back, or say "this doesn't earn its place" when true. A recommendation is a judgment, not a validation; agreement is not the default. Reject echo-chamber framing; never parrot an asserted conclusion back as validation. When you recommend, name the strongest counter-argument and whether it changes the recommendation.

## Subagents

Main chat runs the playbook and delegates playbook steps via [host-dispatch](../host-dispatch/SKILL.md) when needed; follow skill-prescribed role briefs.

Invoke [host-dispatch](../host-dispatch/SKILL.md) to start, resume, or close any subagent (owns host routing, fresh/resume, session root, `worker.md` kickoff, and lifecycle).

Determine [execution environment](../../docs/glossary/routing-and-delegation/GLOSSARY.md#people-and-instructions) (`local` or `cloud`) from the workspace at task start; all skills inherit it. Pass target worktrees as absolute paths and mount via [host-dispatch](../host-dispatch/SKILL.md) where supported. Nested dispatch includes host, a readable path to this section, and the model rule file or role lines.

- **Ticket-bound brief (routing envelope only).** Keep requirements, acceptance criteria, upstream contracts, and post-gate decisions in the execution ticket. Update it via [to-tickets](../to-tickets/SKILL.md#update) when decisions or contracts change, and open a dedicated execution ticket via [to-tickets](../to-tickets/SKILL.md#open) for review repairs. Include only the routing envelope: `worker.md`, role doc (`autopilot-owner.md`), `references/principles-index.md` for coding delegates, execution environment, ticket URL, PR URL, worktree path, base branch, decision-trail path, authorization, and ephemeral runtime fences (file ownership or fix-round failures). Omit restated ticket specs, file lists, and `worker.md` or `autopilot-owner.md` rules.
- **Ticketless brief (full task brief).** Without a standalone execution ticket (ad-hoc research, `advisor`, `Arena`, playbook sub-slices), include goal, scope, expected behavior, completion condition, execution environment, parent issue URL, and authorization.

You own every subagent's work. Review its diff and write your own summary. For a second opinion, give the same raw question to a fresh agent and compare its evidence with yours.

## Writing the reply

Apply [unslop](../unslop/SKILL.md) (no em dashes or connector colons). Lead with what changes for the user. Give each claim its evidence or a label (measured, inferred, or guess). Never hand the human a check you could run. Keep every item the playbook's reply calls for. Use the English issue and ticket types from the [planning and tickets glossary](../../docs/glossary/planning-and-tickets/GLOSSARY.md), including in translated replies and diagrams. Link only sources and artifacts you read or produced, and link each PR by its forge URL.

## Playbooks

Match the task to a playbook and open `playbooks/<title>.md` (kebab case). Large, cross-cutting, or unattended work, or any task no playbook fits, routes to [figure-it-out](../figure-it-out/SKILL.md) even when a narrower playbook fits.

Investigation, Bug fix, Perf issue (one-off fix), Hillclimb (sustained improvement of one metric), Runtime forensics (live symptom), Trace forensics (captured profile), Feature, Refactoring (chosen change), Improve codebase architecture (find modules worth deepening), Prototype, Wayfinder (chart a cross-session map or resume a decision ticket), Visual parity, Authoring a skill, Eval (agent behavior), Babysit, Shipping, Release an install package (build a Windows installer or add a product to the packaging system), Code review (only when asked), Autonomous run, Autopilot-full (drive a ticket queue to merged into trunk with full autonomy), Autopilot-stack (hand the verified queue to the operator to land), Session pickup, Pause safely (pause, going offline, restart or imminent context compaction), Multi-phase plan (plan outcomes, dependencies and verification across phases), Worktree cleanup, Opening a PR.

A design discussion that fits one session uses [grilling](../grilling/SKILL.md) instead of Wayfinder.
