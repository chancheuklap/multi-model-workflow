# Working on mmwstack

When working on mmwstack, follow the [mmwstack glossary map](mmwstack/docs/GLOSSARY-MAP.md) to the relevant definitions and use their terms.

## Release and install mmwstack-v2

1. Merge the approved MMW PR directly into `main`. In `~/multi-model-workflow`, fetch `origin/main` and confirm the release SHA. On the first v2 release, use the Home worktree with the v2 installer. For later releases, skip step 2 only if the Home pin is on `origin/main` and `git diff --quiet "$(cat ~/.agents/repos/mmwstack-revision)" origin/main -- mmwstack-v2/` exits 0.
2. In the linked Home worktree based on current main, run `~/.agents/scripts/worktree scratch node scripts/install-mmwstack.mjs`. Verify the pin, contents and modes once. Run selected checks before pushing and merge the verified Home PR with approval.
3. On MBP-16 and MBP-14, fetch MMW main and fast-forward clean Home main. Confirm the pin and zero managed drift on each Mac. Run `scripts/sync-herdr` only for affected files. Preserve unrelated edits.
4. Let the bound Mac publish the private Cloud plugin once. Confirm the matching release receipt. Follow `~/.agents/docs/codex-cloud.md` for recovery and for the separate Custom Instructions update.

Resume at the first missing result. Reuse existing evidence and stop when the requested targets match. Extra trials require a specific evidence gap, failure or operator request.

## How mmwstack works with the Home Repo

**Respect the Home Repo boundary.** In a paired workspace, agent sessions start in the Home Repo, which holds owner instructions, the model rule, native host adapters, and the installed skill library. `mmwstack` is the portable skill-pack source installed into it. Keep host-specific wiring in the Home Repo's adapters and setup docs. Keep host-specific subagent dispatch in [host-dispatch](mmwstack/skills/host-dispatch/SKILL.md) rather than inside general playbooks or skill bodies.

**Start a Codex Cloud task.** Use the task's project checkout and verify it matches any revision specified for the task before editing. Apply the project's instructions. A delegated child stays within the project and scope specified in its brief.

**Trace prompt loading across work stages.** Before editing a prompt, trace what is already in context at that stage: persistent instructions, [mmw-mode](mmwstack/skills/mmw-mode/SKILL.md) when active, the selected playbook, the invoked skill, and any disclosed references. Keep direct skill calls working when the operator skips `mmw-mode` by routing delegation directly through [host-dispatch](mmwstack/skills/host-dispatch/SKILL.md) instead of repeating mode rules in each skill.

**Protect upstream prompt craft and glossary unity.** Most `mmwstack` prompts are adapted from [pstack](upstream/pstack/) and [Matt Pocock's skills](upstream/mattpocock/skills/). Their wording and terms carry the upstream authors' field-tested craft, so preserve them as the default baseline instead of rewriting or paraphrasing freely. Override or delete specific upstream wording only when we explicitly judge, from frontier prompting standards or observed model behavior, that it limits reasoning breadth or depth or harms current models. Reuse existing terms from the [mmwstack glossary map](mmwstack/docs/GLOSSARY-MAP.md) and the Home Repo glossary rather than coining new terms or synonyms, so every agent moving across skills shares one vocabulary and mental model.

## Bring upstream changes into mmwstack

**[pstack](upstream/pstack/) updates.** Diff the upstream snapshots first. Compare each changed method with its mmwstack counterpart, accounting for renamed skills and playbooks. Map upstream `skills/principle-<name>/SKILL.md` changes into `mmwstack/skills/mmw-mode/references/principles/<name>.md` (stripping skill frontmatter and keeping counter-default trigger entries in `mmw-mode/SKILL.md` plus all principles in `08-principles.md`, per [ADR 0003](docs/adr/0003-fold-principles-into-mmw-mode-references.md) and [ADR 0006](docs/adr/0006-prune-mmw-mode-to-routing-pointers-and-counter-default-principles.md)). Apply the upstream change where it fits; preserve mmwstack's routing, model choices and handoffs.

**[Matt Pocock's skills](upstream/mattpocock/skills/).** Read the source method and find the mmwstack step that needs its result. Extend that step if it already owns the decision. Add a separate skill only when a caller needs a distinct method and can judge its result.

For either source, trace the changed method from its trigger to the caller that uses its result.

For investigations, report findings. For proposals, state the decision rule and give an example that distinguishes the proposed behavior from the current one.

## Write instructions for agents

Write English prompts with the host's installed `writing-for-agents`. Keep one operation's steps together. Use a separate reference for a branch that other callers can skip in full. [Customization guide](mmwstack/docs/guide/09-make-it-yours.md)

Record each meaning in its domain glossary, qualifying a word that has different meanings across contexts. [mmwstack glossary map](mmwstack/docs/GLOSSARY-MAP.md)

Use the canonical English names for issues and ticket types in every language, including replies and diagrams. Record discarded translations under `_Avoid_` beside the term they referred to. [Planning and tickets](mmwstack/docs/glossary/planning-and-tickets/GLOSSARY.md)

Link a bundled skill by its exact name and the relative path to its `SKILL.md`. Instructions copied outside the bundle use the skill name available to the receiving agent.

Use one set of instructions across hosts. Specify who acts, the trigger and the required result. Each host uses its available tools. Replace imported `loop` or `automate` calls with the required capability, such as a scheduled wake with the original cadence and stop condition. [Unattended runs](mmwstack/docs/guide/07-overnight.md)

## Decide where an instruction belongs

| Where | What the instruction decides |
| --- | --- |
| Mode | **Non-negotiables** gives the main chat the trigger and required action, route or stop, including which route takes precedence. **Principles** indexes counter-default triggers, and **Autonomy** sets authorization. **Playbooks** indexes tasks by requested outcome. Subagent dispatch and brief rules live in [host-dispatch](mmwstack/skills/host-dispatch/SKILL.md). |
| Playbook | How the main chat advances a class of task to delivery. It owns step order, when to call a method and what lets the chat continue, switch, stop or hand off. |
| Skill | How one method turns given inputs into a result the caller can judge. Its name and description identify when to use it. It can call other skills or direct its own subagents. |
| Assignment brief | The files, symbols, targets and commands for this particular assignment. Put a fixed command or format in a playbook when its runs depend on that exact form. |

Split a mixed prompt where the method returns its result. Keep a short local action in its step. Before reporting a speedup, the mode requires a measurement check. **Perf issue** applies it to the baseline. **Hillclimb** applies it before freezing a benchmark. The skill checks whether failed requests made the run look faster. [benchmark-checklist](mmwstack/skills/benchmark-checklist/SKILL.md) · [Perf issue](mmwstack/skills/mmw-mode/playbooks/perf-issue.md) · [Hillclimb](mmwstack/skills/mmw-mode/playbooks/hillclimb.md)

Read each principle you change in full under `mmwstack/skills/mmw-mode/references/principles/`. Edit trigger conditions in [mmw-mode](mmwstack/skills/mmw-mode/SKILL.md#principles). Mirror those entries in the [coding delegate index](mmwstack/skills/mmw-mode/references/principles-index.md) with links relative to that file. Keep each rule in its leaf. Link the leaf at the step where the decision arises and keep the [Principles guide](mmwstack/docs/guide/08-principles.md) aligned.

## Write a playbook

Route by input and requested outcome. **Forensics** diagnoses a live symptom or captured startup profile. **Perf issue** fixes measured startup slowness. Put the playbook in `mmwstack/skills/mmw-mode/playbooks/<title>.md` using a lowercase, hyphenated title. Give the path in the mode index when the filename differs from that title. [Forensics](mmwstack/skills/mmw-mode/playbooks/forensics.md)

Write backward from the handoff. The main chat uses the numbered steps as its checklist. Order steps by the evidence each needs. At a skill call, give the input, the required result and how the main chat uses it.

```markdown
### <Playbook name>

**You own <outcome>.** <Input or scope that distinguishes this route.>

1. <Obtain what the next decision needs.>
2. <Act on it. Call the relevant skill where its result is needed.>
3. <Check the result. State when to stop or hand it back.>

**Reply:** <Deliverable, evidence and open decisions.>
```

Write just enough to choose the next step and recognize completion. **Opening a PR** opens the PR and returns its status. **Autopilot-full** drives a ticket queue through verification and merge into the project branch. [Opening a PR](mmwstack/skills/mmw-mode/playbooks/opening-a-pr.md) · [Autopilot-full](mmwstack/skills/mmw-mode/playbooks/autopilot-full.md)

## Choose the delegate by who defines the work

**Direct playbook delegation.** The main chat owns the playbook, defines the assignment and checks the result. Give the delegate its ticket-bound routing envelope when an execution ticket carries the assignment, or its goal, scope and completion condition for ticketless sub-delegation. **Feature** delegates scoped implementation this way. [Feature](mmwstack/skills/mmw-mode/playbooks/feature.md)

**Delegation inside a skill.** The skill defines each role, its inputs, its result and how the main chat judges it. **Feature** uses [arena](mmwstack/skills/arena/SKILL.md) for competing implementations. For Spec or Ticket review, [ambiguity-scan](mmwstack/skills/ambiguity-scan/SKILL.md) briefs one fresh, read-only general-purpose reviewer. It checks the draft against its sources and the stage's writing requirements. It reviews a ticket batch as a whole. A second reviewer checks repository facts for medium or large breakdowns.

In mmwstack delegation prompts, assign new work to a fresh subagent. Resume one when the assignment needs state costly to transfer, such as uncommitted changes. Keep delegation within the assignment and follow the skill's fallback when the host cannot spawn. Name the work role in the prompt. Use only the model assigned to that role in the operator's model rule, including an explicit choice to inherit. [host-dispatch](mmwstack/skills/host-dispatch/SKILL.md)

## Connect a new workflow to the existing skills

- **Main-chat intake.** Route new repository tasks, including read-only work and directly named skills, through [to-tickets](mmwstack/skills/to-tickets/SKILL.md) to open or reuse the work issue. The coordinator records decisions, handoffs and results there. Assigned roles execute the existing ticket.
- **Planning.** [Wayfinder](mmwstack/skills/mmw-mode/playbooks/wayfinder.md) records cross-session decisions on a map. A spec drawn from that map links back to it. [to-spec](mmwstack/skills/to-spec/SKILL.md) records agreed behavior. [to-tickets](mmwstack/skills/to-tickets/SKILL.md#split) splits the agreed spec into execution tickets. Each ticket is a direct child of the spec issue. A standalone problem with one deliverable becomes a ticket on the original issue. [Ticket splitting](mmwstack/skills/to-tickets/references/split.md)
- **Code delivery.** On authorized execution, open or reuse one PR per code ticket and link them both ways. Pass the execution ticket URL and any existing PR URL through a lean routing envelope to the agent writing the code, keeping scope and acceptance criteria in the ticket.
- **Visualization.** Replace imported `visualize` or `canvas` calls with [big-pics-little-words](mmwstack/skills/big-pics-little-words/SKILL.md), the unified standalone HTML artifact skill.
- **App verification.** Route the caller to the project's `verify-<app>` for the target app and surface. Only when none matches, use [verify-this](mmwstack/skills/verify-this/SKILL.md). Keep its internal references to [control-cli](mmwstack/skills/verify-this/references/control-cli.md) for terminals and [control-ui](mmwstack/skills/verify-this/references/control-ui.md) for graphical interfaces.
- **Formal verification.** Whenever a change touches `covered code` or guarded state, invoke every matching project `formal verification skill` (`formal-verify-<area>`, or any differently named skill covering that area) alongside `verify-<app>`, syncing models, formal verification harnesses, and coverage records in the PR without advancing `sync commit` pre-merge. The independent [PR verifier](mmwstack/skills/mmw-mode/references/pr-verifier.md) runs the matching skills at the assigned head.
- **Delivery upkeep.** [Shipping](mmwstack/skills/mmw-mode/playbooks/shipping.md) checks whether the final delivery needs updates to app or formal verification skills or the glossary. It reuses valid evidence and assigns missing work within the affected scope. For drift use [maintain-formal-verification-skill](mmwstack/skills/maintain-formal-verification-skill/SKILL.md) and [maintain-verification-skill](mmwstack/skills/maintain-verification-skill/SKILL.md) as applicable. Advance `sync commit` only to a settled integration commit with confirmed matching coverage.
