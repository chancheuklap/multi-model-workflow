---
name: grilling
description: "Stress-test a proposed approach, decision, or idea through an interview. Update the glossary and ADRs via domain-modeling. Use on 'grill' requests or design stress tests."
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give a recommended answer when the evidence supports one. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

When recommending an answer, word the question so "yes" accepts your recommended answer.

Keep `➡️` recommended answers for engineering choices grounded in the codebase, specs, or measurements. For each tacit business, domain, or preference question where you lack ground truth, omit the recommendation so you do not anchor the operator, and phrase that question concretely and neutrally around a single object and a single judgment dimension.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. Look up simple facts directly. Use prior findings and their sources to frame the decision. For deeper investigation, give [research](../research/SKILL.md) the remaining question, its context and the work issue URL. Don't ask the user for anything you could look up yourself. The _decisions_ are the user's: put each to them and wait.

If a decision in this round requires the operator to try the options and prototyping is authorized, run the [Prototype playbook](../mmw-mode/playbooks/prototype.md) in this chat. Resume the interview with their answer.

Use [principle-first-principles-thinking](../mmw-mode/references/principles/first-principles-thinking.md) when a recommendation turns on an unsettled constraint or tradeoff. For an unsettled design, apply [principle-start-from-what-exists](../mmw-mode/references/principles/start-from-what-exists.md) before proposing options. Neither adds rounds or changes the question format.

When working in a repository, load and use [domain-modeling](../domain-modeling/SKILL.md) throughout the interview. Update the project's glossary inline as terms settle and offer an ADR when a trade-off meets its criteria. It adds no rounds and does not change the question format. Skip it when no repository is in scope or the caller asks for a stateless interview.

When a playbook sets a narrower goal, return as soon as that goal is met. Otherwise, the session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.
