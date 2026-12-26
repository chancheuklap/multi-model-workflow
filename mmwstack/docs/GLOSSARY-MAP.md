# mmwstack glossary map

Each context defines the words mmwstack uses to make a particular kind of decision. Start with the question you need to answer.

## Contexts

| Question | Context |
| --- | --- |
| Who selects a playbook, which model gets the brief, and how does a panel divide or compare the work? | [Routing and delegation](glossary/routing-and-delegation/GLOSSARY.md) |
| What lets a run continue without the operator, stop cleanly, or resume under another agent? | [Unattended runs](glossary/unattended-runs/GLOSSARY.md) |
| What questions remain on a map, what has been agreed, and which ticket can start? | [Planning and tickets](glossary/planning-and-tickets/GLOSSARY.md) |
| Which principle changes a design decision, what does a sketch settle, which modules are worth deepening, and what qualifies for a refactoring or comment removal? | [Engineering design](glossary/engineering-design/GLOSSARY.md) |
| What can an investigation establish about behavior, history, risk, or an earlier session? | [Investigation](glossary/investigation/GLOSSARY.md) |
| What can a benchmark, live process, or captured trace establish about a regression, leak, or stalled operation? | [Performance](glossary/performance/GLOSSARY.md) |
| Which artifact settles a visual question, catches the operator up, or sends an action to a bot? | [Design and presentation](glossary/design-and-presentation/GLOSSARY.md) |
| What claim did a check test, on which product path, and with what evidence? | [Product verification](glossary/product-verification/GLOSSARY.md) |
| Which repository checks run at commit, push, and the deploy gate, and how does a config correction prevent a miss? | [Repo checks](glossary/repo-checks/GLOSSARY.md) |
| Which property of the code was checked, under which bounds and assumptions? | [Formal verification](glossary/formal-verification/GLOSSARY.md) |
| How does a checked model become a reader's chart, and what can a marked state or loop show? | [Statechart](glossary/statechart/GLOSSARY.md) |
| Who owns the PR, what does its watcher report, and when is a stack or worktree ready for the next action? | [Pull request delivery](glossary/pull-request-delivery/GLOSSARY.md) |
| How are skills written, how do session reviews and recurring corrections improve a repository or skill, how do task and teaching prompts differ, and what does a blind eval measure? | [Skill authoring](glossary/skill-authoring/GLOSSARY.md) |
| How do chapters, lessons and pages relate, and what can a returning tutor infer from a learner’s activity? | [Teaching](glossary/teaching/GLOSSARY.md) |

For a named principle, the [principles guide](guide/08-principles.md) lists the decision each rule changes and links to its instructions.

## Relationships

- A [teaching explanation](glossary/skill-authoring/GLOSSARY.md#requests-replies-and-teaching) can stand alone. A [lesson](glossary/teaching/GLOSSARY.md#purpose-and-sequence) teaches a learner. A tutor can use [learning evidence](glossary/teaching/GLOSSARY.md#progress-and-evidence) across sessions to revise the course outline without changing the mission.

- The main chat selects a playbook and gives each [worker](glossary/routing-and-delegation/GLOSSARY.md#worker-assignments) a brief for its assignment. The model rule supplies the model for the role. A worker assigned as [PR owner](glossary/pull-request-delivery/GLOSSARY.md#the-pr-and-its-owner) owns that branch and PR. A replacement can take over both. A PR owner is an [owner session](glossary/routing-and-delegation/GLOSSARY.md#people-and-instructions) and can start delegates. A [delegate](glossary/routing-and-delegation/GLOSSARY.md#people-and-instructions) follows its assignment and can send a needs reply for a step it cannot run.
- A map issue is the parent of its decision tickets. Its decision frontier shows which questions a session can claim. A spec written from the map links to the recorded answers and approved prototypes. [Wayfinder decisions](glossary/planning-and-tickets/GLOSSARY.md#wayfinder-decisions)
- A spec issue is the direct parent of its [plan issue](glossary/planning-and-tickets/GLOSSARY.md#phases-and-decisions) and execution tickets. Tickets drawn from the plan link to it. Ticket splitting determines which outcomes can be assigned independently. During authorized implementation, a code ticket and its PR link to one another. The ticket frontier identifies work whose direct blockers are complete. The merge frontier identifies the lowest unmerged PR in a stack. [Ticket dependencies](glossary/planning-and-tickets/GLOSSARY.md#assignments-and-dependencies) · [PR stacks](glossary/pull-request-delivery/GLOSSARY.md#queues-project-branches-and-landing)
- A product spec states the agreed behavior. Its expected result becomes a ticket acceptance criterion. An approved prototype fixes the design question the operator settled. A proof artifact records what happened when the implementation was checked.
- A measurement baseline is a starting measurement. A visual parity baseline consists of frozen reference screenshots. A settled baseline records a decision the implementation must preserve. [Measurements](glossary/performance/GLOSSARY.md#benchmark-claims) · [Screenshot baselines](glossary/design-and-presentation/GLOSSARY.md#design-decisions-and-evidence) · [Settled decisions](glossary/engineering-design/GLOSSARY.md#engineering-decisions)
- A formal property states a promise about covered code. A TLC property is a formula configured for a model check. A counterexample trace records a path through the model. Replaying that path against the code tests whether the product has the defect. A captured performance trace records an actual execution. [Formal checks](glossary/formal-verification/GLOSSARY.md#verification-tools-and-evidence) · [Statechart rules](glossary/statechart/GLOSSARY.md#model-and-rules) · [Captured traces](glossary/performance/GLOSSARY.md#diagnosing-a-capture)
- An ambiguity scan reads a draft before code exists. A [code review](glossary/engineering-design/GLOSSARY.md#code-review) checks a finished project branch on three axes. Each runs once for its scope, and only the operator asks for another.
- An architecture [seam](glossary/engineering-design/GLOSSARY.md#the-design-seen-by-its-callers) is where behavior can be substituted. The [test seam](glossary/product-verification/GLOSSARY.md#evidence-and-observation) is the interface where a test observes the result.
- The [arena](../skills/arena/SKILL.md) skill compares artifacts produced for the same task and picks one as the base for the result. A blind skill eval compares agent behavior to decide whether to promote a variant. A PR base is the branch a change targets.
- A [deepening opportunity](glossary/engineering-design/GLOSSARY.md#the-design-seen-by-its-callers) is a place the Improve codebase architecture playbook proposes to improve. A candidate is a runner's design package in Arena, or a blinded participant in an Eval. An [improvement candidate](glossary/skill-authoring/GLOSSARY.md#session-reviews-and-recurring-corrections) is a proposed change to a repository's environment surfaced by [correct](../skills/correct/SKILL.md). The operator picks an opportunity, and when the operator asks for alternative interfaces, architect compares candidates for it through Arena.
- A hillclimb's decision log records the measurement for each attempt and whether the change was kept or reverted. [Hillclimb experiments](glossary/performance/GLOSSARY.md#hillclimb-experiments)
- In an mmwstack run, a code ticket's PR opens ready for review unless the operator or ticket reserves readiness. [PR readiness](glossary/pull-request-delivery/GLOSSARY.md#the-pr-and-its-owner)

## What belongs in the glossary

Include a term when its mmwstack meaning changes a choice, responsibility, check, result, or handoff. A watcher verdict that occurs rarely belongs here if it determines what can happen to a PR. Give each sense one home. Record an alias where readers encounter it, and qualify a shared word when contexts use it differently.

Ordinary technical words keep their usual meanings. Filenames, commands, vendor names, and individual test cases belong with their source unless they name a distinct concept or state the reader needs to interpret.
