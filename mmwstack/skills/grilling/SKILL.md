---
name: grilling
description: "Relentlessly stress-test a plan, decision, or idea while updating glossary and ADRs via domain-modeling. Use on plan stress-tests or 'grill' triggers."
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

When the problem itself is unsettled, make Round 1 cover the foundations without `➡️` recommendations or multiple-choice options: the pain point, target consumer with SLAs and invariants, hard constraints, what is out of scope, how it is handled today and why that fails, and how success is measured. Then confirm a 2 to 3 sentence **Anchored Hypothesis** before branching the design tree.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts your recommended answer.

Open each round with **Critique First**: name the weakest point, blind spot, or strongest counter-argument in the current direction before listing the frontier questions. Keep `➡️` recommended answers for engineering choices grounded in the codebase, specs, or measurements. For each tacit business, domain, or preference question where you lack ground truth, omit the recommendation so you do not anchor the operator, and phrase that question concretely and neutrally around a single object and a single judgment dimension.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), give a fresh general-purpose subagent the lookup, its context and the work issue URL. Dispatch via [Subagents](../mmw-mode/SKILL.md#subagents) and [host-dispatch](../host-dispatch/SKILL.md) with the `judgment and prose` role. Ask for the fact and its source. Don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

If a decision you need in this round depends on the operator trying the options, run the [Prototype playbook](../mmw-mode/playbooks/prototype.md) in this chat. Resume the interview with their answer.

Use [principle-first-principles-thinking](../mmw-mode/references/principles/first-principles-thinking.md) and think through it when forming each recommended answer. For an unsettled design, apply [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) before proposing options. Neither adds rounds or changes the question format.

For software to build or change with an unsettled multi-module design, once the **Anchored Hypothesis** is confirmed, fan out up to three fresh read-only delegates in parallel via [Subagents](../mmw-mode/SKILL.md#subagents) and [host-dispatch](../host-dispatch/SKILL.md) with the `judgment and prose` role. Give each delegate only the **Anchored Hypothesis**, settled decisions (no chat narrative), and its single **brainstorm lens** group card ([references/lens-viability-triz.md](references/lens-viability-triz.md), [references/lens-cost-ops.md](references/lens-cost-ops.md), [references/lens-ergonomics-debt.md](references/lens-ergonomics-debt.md)). Follow the non-blocking rule above while they run, verify findings directly in this chat (no separate synthesizer), record any missing group or no-subagent host as `not run` per [principle-fresh-eyes-beat-self-review](../mmw-mode/references/principles/fresh-eyes-beat-self-review.md) (never run lenses in this chat), and re-run only the affected lens groups if the **Anchored Hypothesis** changes materially. For small or localized edits, skip this step or run one matching lens group.

When working in a repository, load and use [domain-modeling](../domain-modeling/SKILL.md) throughout the interview. Update the project's glossary inline as terms settle and offer an ADR when a trade-off meets its criteria. It adds no rounds and does not change the question format. Skip it when no repository is in scope or the caller asks for a stateless interview.

When a playbook sets a narrower goal, return as soon as that goal is met. Otherwise, the session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
