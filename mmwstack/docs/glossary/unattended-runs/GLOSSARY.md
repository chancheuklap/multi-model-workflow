# Unattended runs

A single task can run to a checkable finish condition. A standing program has a coordinator, a PR queue has explicit merge authority, and a handoff preserves verified progress for the next agent.

## Language

### One task or a program

**Overnight contract**:
The operator's handoff for work that continues while they are away. It names the goal, the check for completion, the permissions for the run, and what to do at a genuine dead end. [Overnight guide](../../guide/07-overnight.md)

**Exit condition**:
The checkable predicate that defines completion before an unattended run starts, such as zero remaining callers of an old API. A plateau calls for a change of approach. The original condition still determines success.

**Watcher**:
A mechanism that wakes the coordinator when a named event occurs, such as a PR merge. A **heartbeat** is the timed check that backs up a watcher or supplies the next check when there is no event to watch. Continued work after disconnection requires a wake-up that survives it.

**Autopilot-full**:
The playbook for driving a queue of execution tickets to merged into `project/<slug>`. [Shipping](../../../skills/mmw-mode/playbooks/shipping.md) delivers the completed project or a standalone PR to the integration branch. The **root coordinator** schedules unblocked `ticket frontier` tickets in parallel off `trunk`, reconciles independent verdicts, and merges authorized, ready PRs promptly so downstream `Blocked by` tickets branch off complete prerequisite code. Each [**PR owner**](../../../skills/mmw-mode/references/autopilot-owner.md) returns a ready PR. The **root coordinator** dispatches one verifier for each ordinary PR. Owners resolve findings directly without another review. [Autopilot-full playbook](../../../skills/mmw-mode/playbooks/autopilot-full.md)

### Authority and supervision

**Session override**:
An instruction such as "keep going" that tells the agent to continue through the operator's absence. The operator can still reserve decisions or explicitly pause the work.

**Full-autonomy grant**:
The operator's permission to make decisions and carry out the agreed work without waiting between steps. An Autopilot grant covers the named queue. For a preference left open, the agent explains its default and how the operator can change it. Reserved gates and Always pause actions, such as a deploy or a customer message, still require the operator.

**Operator gate**:
A decision or action the operator reserves, such as landing a particular PR. The operator's **go** authorizes execution of the stated program. Under [mmw-mode Autonomy](../../../skills/mmw-mode/SKILL.md#autonomy), independent, reversible work continues while a required decision waits.

**Root coordinator**:
The chat responsible for the whole program. In Autopilot it schedules the `ticket frontier`, reconciles verdicts published by independent PR verifiers, merges authorized, ready child PRs into the project branch under **Autopilot-full**, updates and closes GitHub issues, and supervises the queue. Each PR owner writes its branch. [Pull request delivery](../pull-request-delivery/GLOSSARY.md)

**Kickoff**:
The assignment that gives a worker its goal, write boundaries, prohibited actions, and the evidence that proves completion. It includes the upstream reports that the worker needs, even when those reports came from sibling agents.

**Audit tick**:
A liveness or pending-event check of an active run when native events are insufficient. The root reuses one mission wake. [host-dispatch](../../../skills/host-dispatch/SKILL.md#mission-scoped-lifecycle) defines when to check and intervene.

**Stuck-after runtime**:
The expected time to an observable sign of progress, drawn from earlier runs of the same kind. A missed signal can warrant a targeted check by the delegate’s parent. Replacement requires evidence of a stall and reconciliation of prior writes.

**Countersign**:
The **root coordinator**'s fresh approval of a proposed relaxation of a check, after an independent verifier supplies proof. It counts as approval only when the operator's grant covers it. A forge-enforced approval still comes through the forge.

**Hold**:
The operator's zero-writes order freezes new admissions and task writes. Affected owners report their state and retain assignments until release. [Execution controls](../../../skills/host-dispatch/references/execution-controls.md) distinguishes Hold, Stop and safe pause.

[mmw-mode](../../../skills/mmw-mode/SKILL.md) · [Autopilot-full playbook](../../../skills/mmw-mode/playbooks/autopilot-full.md)

### Pausing and resuming work

**Pause safely**:
An explicit suspension of in-flight work at an atomic boundary. The agent finishes or backs out the current unit, records pending edits in a work-in-progress commit, and leaves a note a fresh agent can read.

**Resume note**:
A record kept outside the chat context that tells the next agent the goal, verified progress, current state, next steps, important files, and known problems.

**Session pickup**:
Taking over work from a specific transcript, remote run, or pushed branch. The prior record establishes the decisions already made. The new agent checks inherited claims against the original goal on the real artifact and routes the remaining work. The new agent confirms current authorization and carries forward existing assignments, review attempts, merges, and watches.

**Resume point**:
Where the next agent can continue after comparing the agreed scope with what actually landed. The pickup may also yield a finished recommendation, a decision to ratify or override a prior conclusion, or a postmortem of a failed run.

[Pause safely playbook](../../../skills/mmw-mode/playbooks/pause-safely.md) · [Session pickup playbook](../../../skills/mmw-mode/playbooks/session-pickup.md)
