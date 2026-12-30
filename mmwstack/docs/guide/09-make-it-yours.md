# Make it yours

[mmw-mode](../../skills/mmw-mode/SKILL.md) is one person's style. The playbooks, routing, and model roles underneath it work just as well with yours. This page covers capturing lessons from a session, fixing the repo so agents stop repeating mistakes, pruning agent-facing prose, authoring a focused skill, and testing a skill change before you trust it.

Start smaller than you think. You don't need many skills on day one, or even this whole plugin. Prompt plainly, watch where agents fail, and add a skill or a check when the same failure shows up twice.

## Fix the environment with [correct](../../skills/correct/SKILL.md)

When agents repeat a mistake or struggle through a session, route the fix to the highest level of enforcement that works instead of repeating yourself in chat:

1. Make the mistake impossible with architecture or a better data structure.
2. Block it with types, or with a lint or CI check whose error names the fix.
3. Catch it with a behavioral test.
4. Write it down last, as a review standard, a skill edit, or a navigation pointer, only for genuine judgment calls.

Human review is not on the list. A reviewer who must catch the same mistake on every PR is the problem this fixes. [correct](../../skills/correct/SKILL.md) handles both repository environment improvements and durable skill edits from one entry point:

```text
/correct agents keep calling the database client directly instead of going through the repository layer
```

For repeated repository mistakes, [correct](../../skills/correct/SKILL.md) reads recent commits, reverts, review comments, and workaround comments, groups repeated errors into mistake classes (two or more occurrences), prioritizes the most frequent classes among [authorized fixes](../../skills/correct/SKILL.md#action-posture), makes one commit per fix, and proves each new check fails on a real past mistake. It keeps a rule table pairing each rule with what enforces it in a dedicated repository standards or rules doc, linked by a single navigation pointer in `AGENTS.md` or `CLAUDE.md`, so an unenforced rule that breaks again escalates immediately.

For a rough session, ask for a retro or tell it to reflect lessons into skills:

```text
/correct retro on this session. capture durable lessons in skills or repo checks.
```

In a session retro, [correct](../../skills/correct/SKILL.md) reads the transcript and audits both repository environment friction (navigation pointers, unwired or missing guardrails, coding standards, bloated agent instruction files, tool economy, no-ops, and information access) and existing skills (six-month durability filter, body edits, and diagnosing missed triggers from the listing and visible cues). Anything a check can enforce routes as a repository improvement candidate rather than skill prose. Single-session candidates and all skill edits wait for your approval before anything changes.

Pair [correct](../../skills/correct/SKILL.md) with [architect](../../skills/architect/SKILL.md) when the fix is a new boundary. Use [repo-checks](../../skills/repo-checks/SKILL.md) when the change is installing or maintaining `.agents/checks.json` and repository hooks. [Run many projects in parallel](./07-overnight.md#run-many-projects-in-parallel) has a prompt that runs [correct](../../skills/correct/SKILL.md) and [architect](../../skills/architect/SKILL.md) across a whole repo.

## Prune agent-facing prose with [no-prose](../../skills/no-prose/SKILL.md)

```text
/no-prose
```

[no-prose](../../skills/no-prose/SKILL.md) audits unstructured agent-facing markdown in scope (`AGENTS.md`, `CLAUDE.md`, `.agents/skills/**`, `.cursor/rules/**`, `.cursor/skills/**`, and architecture docs) and reports proposed changes. With editing approval it encodes mechanically enforceable claims as code, types, lints, or tests, and deletes claims that code or existing checks already enforce. On explicit request it runs a 3-arm blinded ablation following the [Eval playbook](../../skills/mmw-mode/playbooks/eval.md) and reports text that misses the pre-registered prune bar. It applies only approved deletions.

[correct](../../skills/correct/SKILL.md) and [no-prose](../../skills/no-prose/SKILL.md) split the work. [correct](../../skills/correct/SKILL.md) starts from recurring agent mistakes and encodes fixes. [no-prose](../../skills/no-prose/SKILL.md) audits existing docs, rules, and skills top-down and proposes changes for approval.

## Author a focused skill

When you already know the workflow you want to capture:

```text
/writing-for-agents write a skill for verifying database migrations in this repo
```

Author and edit skills directly with [writing-for-agents](../../skills/writing-for-agents/SKILL.md), validate that YAML frontmatter parses and every linked path exists, and prepare the change with the [Opening a PR playbook](../../skills/mmw-mode/playbooks/opening-a-pr.md). Agent-facing prose has a higher bar than human prose, because an unhelpful sentence becomes an instruction some future agent follows. Let [writing-for-agents](../../skills/writing-for-agents/SKILL.md) hold that bar rather than writing a `SKILL.md` freehand.

In mmwstack, edit principle triggers in [mmw-mode](../../skills/mmw-mode/SKILL.md#principles). The [coding delegate index](../../skills/mmw-mode/references/principles-index.md) is generated from those entries. Link the full rule from the step that needs its judgment.

Two special cases have their own generators. A skill that must drive your app and prove behavior is a verification skill, so use [create-verification-skill](../../skills/create-verification-skill/SKILL.md) and [maintain-verification-skill](../../skills/maintain-verification-skill/SKILL.md) instead. A skill that checks a property of your code with a model checker, a proof, or another verifier is a formal verification skill, so use [create-formal-verification-skill](../../skills/create-formal-verification-skill/SKILL.md) and [maintain-formal-verification-skill](../../skills/maintain-formal-verification-skill/SKILL.md). [Verify and ship](./06-verify-and-ship.md#prove-a-property-with-a-formal-verification-skill) covers both kinds.

## Write docs to a standard with [technical-writing](../../skills/technical-writing/SKILL.md)

Skills aren't the only prose you ship. For docs, RFCs, readmes, PR descriptions, and commit messages:

```text
/technical-writing review the readme changes
```

[technical-writing](../../skills/technical-writing/SKILL.md) picks a tutorial, how-to, reference or explanation for each audience in a document. PR descriptions and commit messages use the language and evidence rules without a document mode. New material for the operator defaults to [Chinese](../../skills/technical-writing/references/write-zh.md), even when the sources are English. Request another language when needed. Edits follow the original language. A product name or command keeps its exact spelling.

[Check the meaning](../../skills/technical-writing/references/reader.md#meaning-check) against what the reader can do. “An operator may restart the service only after validation passes” gives permission. “The service restarts after validation” promises automation. [ambiguity-scan](../../skills/ambiguity-scan/SKILL.md) checks for changes like this before grading wording. The engineering section of a spec keeps its full requirements.

[big-pics-little-words](../../skills/big-pics-little-words/SKILL.md) uses the same guidance for labels and captions. [teach](../../skills/teach/SKILL.md) applies it to lessons and feedback while keeping practice and later recall.

## Test a skill change blind

A skill edit affects every future session, so test it like the experiment it is. The same goes for adopting someone else's skill. Check that it makes the agent better on your work before you keep it.

```text
/mmw-mode run the eval playbook on this skill change. same task for both variants, candidates stay blind.
```

When a skill keeps missing and you know what it should do, change and test it in one task:

```text
/mmw-mode update the review skill so it flags missing migrations, and eval the change.
```

Asking for the eval up front keeps the edit honest. A fix written from one bad session tends to overfit that session, and over many edits the skill drifts. The eval catches the drift before it ships.

The [Eval playbook](../../skills/mmw-mode/playbooks/eval.md) is built around one failure mode, the observer effect. An agent that knows it's being evaluated behaves differently. So candidate agents get an organic-looking task in sanitized directories, never the words "eval" or "candidate", and never each other's existence. One judge scores all outputs under neutral labels, and chain-following gets graded from which files each candidate actually read, not from what it claims.

Read every output yourself before accepting the verdict. If you disagree with the judge, suspect the rubric before you suspect your judgment.

**Pitfall:** don't edit a skill mid-task because it's misbehaving. Fix it in its own PR and keep the task moving. A skill edit that ships tangled into feature work is invisible to review and impossible to evaluate.

Next: [Recipes and pitfalls](./10-recipes-and-pitfalls.md).
