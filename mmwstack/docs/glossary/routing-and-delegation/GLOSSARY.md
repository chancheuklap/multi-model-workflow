# Routing and delegation

The main chat chooses how to carry out the operator's request. A delegate's brief sets its job, the model rule supplies its model, and the chosen method determines what comes back.

## Language

### People and instructions

**Operator**:
The person who directs the run, authorizes work, and decides product questions. A user story may describe someone else who uses the product.
_Avoid_: owner on its own when a PR owner could also be meant.

**Main chat**:
The conversation that receives the **operator**'s request and runs the selected **playbook**. It owns the checklist and the delegations, checks what the agents produced, and reports to the **operator**.

**Execution environment**:
Where the host assigned the **main chat**'s workspace for the task. Its value is `local` when the workspace runs on the **operator**'s computer and `cloud` when it runs in a cloud workspace. **Subagents** inherit this value through host dispatch or their **briefs**, including when a replacement starts a new session. [host-dispatch](../../../skills/host-dispatch/SKILL.md)

**Invoker**:
The **operator**, **playbook** step, or **skill** that calls a **skill** and supplies its inputs. The **skill** returns its result to the invoker, who decides what happens next.
_Avoid_: caller for the invoker. A caller is code or a person that uses a module's interface.

**Skill**:
A named set of reusable instructions that an **operator** or another skill can invoke. A **playbook** can call a skill for one step.

**Playbook**:
A sequence of steps for a kind of task, such as an investigation or a bug fix. The **operator** can name the playbook inside the mode. The **main chat** copies its steps into the checklist.

**Non-negotiable**:
A trigger in the mode that ties a condition to a required action, such as opening a work issue for a new repository task.

**Throughput checkpoint**:
A decision about how to divide work. It records what must finish first, which workstreams are independent, which writes would share state, and the smallest safe division. One **worker** can be the result.

**Subagent**:
An agent assigned a bounded part of the work. A routed **skill** can give it a role-specific **brief**. The parent remains responsible for the result. Under Guard the Context Window, a subagent that reads a large collection returns only its findings and their sources to its parent. [principle-guard-the-context-window](../../../skills/mmw-mode/references/principles/guard-the-context-window.md)

**Delegate**:
A **subagent** carrying out a scoped assignment. Code delegates, helpers, **readers**, investigators, **runners**, judges and reviewers are delegates.

**Needs reply**:
A **delegate**'s reply `needs: <skill or step, and the inputs it needs>`, sent when a required step exceeds its tools and the **skill** has no applicable fallback.

**Owner session**:
An agent session that carries an assignment as its own and starts **delegates** itself. A PR owner can take this role.
_Avoid_: delegate for an owner session, owner alone for the operator.

**Brief**:
The instructions one **delegate** receives. For a ticket-bound assignment, the brief is a lean routing envelope identifying the **execution environment**, assigned execution ticket URL, existing PR URL or exact revision when relevant, absolute worktree path, branch, base branch, authorized stopping point, operator authorization, and any ephemeral runtime boundaries or fix-round evidence, while requirements and acceptance criteria stay in the ticket. For a ticketless assignment (ad-hoc research, **advisor** consults, **Arena** runners, or sub-slices inside one playbook), the brief states the **execution environment**, the **operator**'s goal, scope, evidence, expected behavior, completion condition, authorization and parent issue URL when present.

**Fresh subagent**:
A new agent session for an assignment with no parent conversation turns. A replacement gets the original **brief**, later directives, and the previous agent's report, branch and verified checkpoint. Continuing with the same agent is reserved for bounded follow-ups on retained assignments or work that needs its costly-to-transfer state, such as a running simulator.

**Lifecycle class**:
The retention scope assigned to a [delegate](#people-and-instructions) or [owner session](#people-and-instructions) under [host-dispatch](../../../skills/host-dispatch/SKILL.md). `top-level` keeps the **main chat** and root coordinator operator-controlled. `ephemeral` closes a one-shot **delegate** when its turn settles. `gated` keeps a **delegate** live for parent review or a bounded follow-up turn until checkpoint settlement. `session` keeps an **owner session**, such as a [PR owner](../pull-request-delivery/GLOSSARY.md#the-pr-and-its-owner) or multi-phase Feature single owner, live across parent turns until **mission-end close**. Nested `ephemeral` and `gated` **delegates** close under their own lifecycle class without waiting for a `session`-tier parent.

**Mission-end close**:
The explicit close of a retained `gated` [delegate](#people-and-instructions) or `session`-tier [owner session](#people-and-instructions) through [host-dispatch](../../../skills/host-dispatch/SKILL.md) when its mission ends. Closing triggers include PR merge, verified stack handoff, checkpoint or diff acceptance, stuck replacement, **operator** Stop, and Pause safely.

[mmw-mode](../../../skills/mmw-mode/SKILL.md) · [host-dispatch](../../../skills/host-dispatch/SKILL.md) · [mmw-help](../../../skills/mmw-help/SKILL.md) · [Feature playbook](../../../skills/mmw-mode/playbooks/feature.md) · [ambiguity-scan](../../../skills/ambiguity-scan/SKILL.md)

### Worker assignments

**Worker**:
A **subagent** that carries out one assignment and returns a result its parent can inspect. For repository work, the worker's **brief** identifies its work issue and any existing PR it will work on. In Bug fix, a worker can return investigation findings with runtime evidence or implement the scoped fix. In Feature, a code **delegate** receives the file scope, named data shape, and success criteria. It produces the code change for the **main chat** to review and verify. [Bug fix playbook](../../../skills/mmw-mode/playbooks/bug-fix.md) · [Feature playbook](../../../skills/mmw-mode/playbooks/feature.md) · [mmw-mode](../../../skills/mmw-mode/SKILL.md)

The worker's kickoff names its goal, write boundaries and completion evidence. A worker assigned as [PR owner](../pull-request-delivery/GLOSSARY.md#the-pr-and-its-owner) is the sole writer of that PR's branch.

**Execution playbook**:
The **playbook** that assigns authorized tickets and directs their delivery. It receives the `ready-for-agent` tickets whose direct blockers have cleared. A multi-phase plan names the execution playbook that determines who may merge and what the **operator** reserves for review. [to-tickets](../../../skills/to-tickets/SKILL.md) · [Multi-phase plan playbook](../../../skills/mmw-mode/playbooks/multi-phase-plan.md)

### Model assignments

**mmwstack model rule**:
The **operator**'s saved assignments of models and settings to roles, in `~/.agents/mmwstack-models.md` or the rule file the **operator** supplies. Each dispatcher reads the section for its host. A **subagent** that will delegate receives that section or the role lines it needs. An assignment that cannot run leaves an unfilled role.

**Model role**:
A named kind of assignment in the model rule. On Codex and AGY, Autopilot starts its PR owner on `PR owner`. Autopilot and Shipping assign independent PR checks to `verifier`. On other hosts the PR owner uses `coder`. Scoped code assignments use `coder` on Codex and AGY. Other hosts retain `feature, refactoring`, `bug-fix`, `perf-issue`, or `hillclimb`. `judgment and prose` covers writing and judgment, `advisor` covers consults of the **advisor**, `reader` covers a read-only assignment to read and report, and `code review` covers finished project-branch reviews. A factual lookup for [grilling](../../../skills/grilling/SKILL.md) uses `judgment and prose`. **Subagents** spawned by [research](../../../skills/research/SKILL.md) use `reader`, and the **main chat** synthesizes research reports itself. Several assignments can share one native profile while using separate model entries. Comment Sicko uses the `judgment and prose` model entry.

**Coder**:
The writable assignment for scoped work in Feature, Refactoring, Visual parity, Bug fix, Perf issue and Hillclimb. It returns the changes and evidence to the parent for review. Autopilot uses the separate **PR owner** assignment for delivery of a whole ticket.

**Reasoning budget**:
The **operator**'s target reasoning level. The targets for `large`, `medium`, and `small` are `xhigh`, `high`, and `medium`, respectively. Setup uses the highest supported level at or below the target. A fixed effort or speed for a role takes precedence over adjustments for an assignment.

**Speed (model role)**:
The choice of standard or fast execution for a **delegate**. Unless the **operator** fixed the role's speed, fast is reserved for failing CI, a broken trunk, or a person waiting on the result to proceed.

**Inherited model**:
The **operator**'s explicit choice of `inherit-parent` or `auto`. Both values run the **delegate** on the parent's model with its inherited settings.

**Panel role**:
A two-seat assignment from `arena runners`. Two entries naming the same model supply two independent agents. Inherited entries also occupy seats. Architect reuses `arena runners` when it runs **Arena**. [arena](../../../skills/arena/SKILL.md) · [architect](../../../skills/architect/SKILL.md)

**Arena judge**:
The **operator**'s fixed model entry for one fresh read-only judge in **Arena** and **Eval**. Independence comes from running the judge in a fresh context rather than filtering a pool against candidate authors.

**Second opinion**:
An answer from a fresh agent given the same question. A request for a second opinion from a stronger model routes to [advisor](../../../skills/advisor/SKILL.md), not an ordinary second opinion.

**Advisor**:
The independent agent a decision owner consults at a major decision, when stuck, or when the **operator** asks. It reads the **brief** and the repository, returns a verdict, and edits nothing. The `advisor` role supplies its model. **Advisor mode** is the **operator**'s instruction to consult it at those checkpoints for the rest of one conversation. [advisor](../../../skills/advisor/SKILL.md)

**Reader**:
The **delegate** role for an assignment that reads and reports, such as a large artifact, a chat transcript, or a [research](../../../skills/research/SKILL.md) track. A reader is read-only and returns its findings with their sources. The `reader` role supplies its model. A **source reader** is one reader that a verification skill's [source wave](../product-verification/GLOSSARY.md#verification-skill-maintenance) assigns a single feature. A **delegate** that judges or writes uses `judgment and prose`. A person who reads a document, as in [reader load](../engineering-design/GLOSSARY.md#the-design-seen-by-its-callers), is a different sense. In Codex App, the native `reader` profile also serves `judgment and prose`, `verifier`, `code review` and `arena judge`. Each assignment keeps its own model entry and the invoking skill's method.

[host-dispatch](../../../skills/host-dispatch/SKILL.md) · [arena](../../../skills/arena/SKILL.md)

### Arena candidates and synthesis

**Arena**:
A comparison of independent attempts at one artifact. Each **runner** receives the same task. A task that assigns each **runner** a **design direction** differs between **runners** only in that direction. The parent chooses one candidate as the base, incorporates selected parts of others, and verifies the combined artifact.

**Runner**:
The agent that produces one independent answer to the **Arena** **brief**. Its **candidate** is the artifact it submits with a short rationale explaining alternatives it considered and rejected. An architect runner submits a design package under the same arrangement.

**Design direction**:
A distinct approach to the same **brief**, such as a different structure or trade-off. By default every **runner** receives the same **brief** and chooses its own direction. When the task asks for alternative interfaces to one module, each **runner** is assigned one direction from architect's [Design it twice](../../../skills/architect/references/design-it-twice.md) reference and the rest of its prompt stays identical. The wireframe sense is [layout direction](../design-and-presentation/GLOSSARY.md#visual-and-interaction-design).
_Avoid_: direction for a constraint that every runner receives.

**Arena rubric**:
Three to six criteria specific to the task, set before the **runners** start. The parent and the **judge** score each candidate against these criteria. The **runners** see the task.

**Judge (Arena)**:
A fresh read-only reviewer dispatched via `arena judge` who scores completed candidates by path label and recommends a base with reasons. The parent reads every candidate and makes the final selection. If no judge runs, the synthesis records that fact.

**Base (Arena)**:
The candidate the parent selects as the starting artifact for synthesis. A **graft** is a selected part of another candidate adapted to fit that base. When the candidates converge on the same design, the consensus can stand without a graft.

**Synthesis note**:
The record accompanying the verified **Arena** artifact. It identifies the base and why it won, the judge's verdict or absence, each graft and its source, rejected alternatives, any convergence or dropouts, and the verification result.

[arena](../../../skills/arena/SKILL.md) · [architect](../../../skills/architect/SKILL.md) · [Design it twice](../../../skills/architect/references/design-it-twice.md)
