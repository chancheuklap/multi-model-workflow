# Verify the result and open a PR

"It compiles" is not evidence. The [principle-prove-it-works](../../skills/mmw-mode/references/principles/prove-it-works.md) makes the agent check the real artifact before it reports success, and your job is to make "the real artifact" checkable. This page covers stating a finish condition, vetting a measured number, generating a verification skill for your app, formally verifying a property tests rarely reach, opening the PR, driving it to merged, and building an install package.

Verification is the slowest step in most agent work, because it's the step that usually waits on a human. Make the agent able to do it, and you stop being the bottleneck. Skip it, and running more agents only gets you more unchecked work to review.

![A prototype plane flies a real test course while she times it with a stopwatch and robots film and checklist the run; the terminal reads verify: pass, evidence: captured.](./images/verification.jpg)

## State the finish condition up front

Put what done means in the first prompt, in whatever words fit:

```text
/mmw-mode add json output to this command. text output stays byte-identical, the json parses, both run against the sample project. show me the evidence.
```

Now the agent has three checks it can run, not a mood to satisfy. When the reply comes back, it should carry the exact commands and outputs. If a check couldn't run, a good reply says "inconclusive". A confident reply without evidence is a warning sign.

Match the check to the change:

- A CLI change runs the real command.
- A UI change walks the changed flow in the running app. When it must match a reference pixel for pixel, the [Visual parity playbook](../../skills/mmw-mode/playbooks/visual-parity.md) diffs screenshots against a frozen baseline instead of judging by eye.
- A parser or migration replays a saved input.
- A perf change compares before and after profiles.
- A storage change reads back the written value.

Ask for the proof as an artifact you can inspect yourself: the failing test and then the passing one, a before-and-after video, the trace, the screenshot. If the fix already merged, ask for the same check again on main. An artifact beats a plausible explanation, because you can challenge it without replaying the whole run.

For a small diff you don't fully trust, [blast-radius](../../skills/blast-radius/SKILL.md) finds what it could break elsewhere. It finds the one fact that makes the change safe and proves that fact by running code, not by arguing for it.

## Vet a measured number with [benchmark-checklist](../../skills/benchmark-checklist/SKILL.md)

A before-and-after number is the easiest evidence to get wrong by accident. A warm cache, a debug build on one side, or work that never ran inside the timed region can each produce a convincing speedup. Before you report or act on a number, type:

```text
/benchmark-checklist vet the export speedup before it goes in the pr
```

[benchmark-checklist](../../skills/benchmark-checklist/SKILL.md) asks seven questions and wants evidence from a run for each:

1. What limits the number, and why isn't it double?
2. Did every side run tuned the way production runs?
3. Does the result break a physical limit, like disk bandwidth or core count?
4. Did anything error or return wrong output?
5. Does it reproduce over alternating runs, with a median and a range?
6. Does it matter end to end, on the path a user waits on?
7. Did the work actually happen inside the timed region?

The verdict comes back as faster, slower, no measurable difference, or inconclusive, with the run count, range, and limiter. It says inconclusive when it can't name the limiter or a side ran untuned. [mmw-mode](../../skills/mmw-mode/SKILL.md) already runs the checklist inside the Perf issue and Hillclimb playbooks, so you type it yourself when you measured something outside them, or when someone else's number looks too good. It's the working form of the [principle-explain-the-number](../../skills/mmw-mode/references/principles/explain-the-number.md).

## Create a project verification skill

Use the project's `verify-<app>` for the surface being tested. If none matches, use [verify-this](../../skills/verify-this/SKILL.md) for this check. To give the project its own reusable verification skill, run:

```text
/create-verification-skill
```

[create-verification-skill](../../skills/create-verification-skill/SKILL.md) interviews the repository, not you. It works out what a user touches, how the app launches locally, what can drive it (e2e when it can drive the surface a person touches, otherwise an existing harness first, then browser and CDP, a PTY, or plain HTTP), what evidence proves behavior, and whether two instances can run side by side. It asks you only what the code can't answer.

It writes `verify-<app>/` in the project's skills directory, agent-facing instructions with exact Launch, Doctor, Drive, Evidence, and Cleanup sections, a Helpers section for any script it ships, plus a feature map under `features/` that indexes what the app does and what result proves each feature works. The skill ships a [worked feature-map example](../../skills/create-verification-skill/references/feature-map-example/) with a README index and one file per feature using the four required H2s. Before handing it over, the generator proves the skill once end to end: launch, doctor check, drive one feature, capture evidence, clean up, then confirm the evidence survived the cleanup. If that proof fails, don't use the output. When e2e drives the surface, it installs `e2e` and its engine package with the project's package manager and keeps `e2e.config.ts` and the scripts inside `verify-<app>/`.

From then on, "verify it in the app" is a step any agent can execute, in this repo, with no setup conversation. Name it in the prompt when you want the proof in a specific form:

```text
/mmw-mode build the bulk-archive action. use /verify-<app> to verify your changes and show me a video and screenshots as proof.
```

```text
/mmw-mode repro this with /verify-<app>. if it repros on main, fix it and show me a video as proof.
```

In Shipping and Autopilot the independent PR verifier uses `verify-<app>` to run the ticket's scenarios at the PR head and runs every matching project formal verification skill (`formal-verify-<area>` or a differently named skill covering that area) when `covered code` or guarded state changed, returning evidence for each.

Treat the verification skill as infrastructure, not a one-off. Commit it, so every person and every agent on the team drives the app the same way. Then [principle-build-the-lever](../../skills/mmw-mode/references/principles/build-the-lever.md). When agents keep writing throwaway scripts to click through the app, ask for a small control CLI that the skill calls instead. Agents spend fewer tokens, and every run becomes repeatable. A CLI that agents use well has these traits:

- A few composable commands, each doing real work, rather than many thin ones.
- A `--dry-run` option on anything destructive.
- Subcommands that reveal features gradually instead of all at once.
- Error messages that say what to do instead.
- Rich `--help` text.
- Machine-readable output, such as JSON.

While you're there, make the dev setup repeatable too: seeded data, test users, and one command that brings the environment up the same way every time.

## Keep the verification skill honest

Apps change, and feature maps go out of date. Run this at least once a day, ideally from a scheduled automation so nobody has to remember:

```text
/maintain-verification-skill
```

[maintain-verification-skill](../../skills/maintain-verification-skill/SKILL.md) audits the generated skill: one read-only source reader per feature in parallel, then one live pass that drives every mapped feature. It ends in exactly one of three outcomes. `clean` means full coverage and nothing to ship. `changed` means one PR of proven corrections, confined to the verification skill's own directory. `blocked` names the blocker. It never edits product code. If the live pass catches a product regression, it reports the regression instead of hiding it with a doc edit.

## Prove a property with a formal verification skill

A verification skill proves the paths you drive. Some bugs live on paths nobody drives: two retries that overlap, a lock that expires mid-write, a state change that arrives out of order. Tests rarely reach those cases. For code where such a bug is costly, run:

```text
/create-formal-verification-skill
```

[create-formal-verification-skill](../../skills/create-formal-verification-skill/SKILL.md) picks the target from the code: a promise the code makes, where a break harms users and tests rarely reach the case that breaks it. It picks the strongest target, not the easiest to verify. Name an area or a bug to start there instead:

```text
/create-formal-verification-skill the job lease and retry logic. a job must never run twice at once.
```

The question picks the tool. Whether events can happen in a bad order suits a model checker over a small model of the design, and TLA+ is the default for that in any language. Whether the code behaves for every input suits a verifier that runs on the code. If no verifier runs on your language, the agent says so and tests the real code with generated inputs, not a hand-written model of the function. A property that must hold at every size can need a proof. The agent tells you which tool it chose and why.

It verifies one property and shows that property failing on a broken variant of the code, because a check you've never seen fail proves nothing. When the current code already breaks the property, you get the counterexample as a short sequence of steps in your code's terms. The property stays as stated, so the finding stays a finding. Product code doesn't change unless you ask.

It writes `formal-verify-<area>/SKILL.md` in the project's skills directory (or uses the project's chosen name) that tells the next agent whether a change touches the `covered code` or guarded state, how to run the check with one command, and how to tell a real bug from a modeling error. Before handing it over, the generator follows that skill once on a scratch change that breaks the property, and the check must catch it. The handoff says what was verified, with which tool and bounds, what the check found, and what it doesn't cover. A pass covers the model or the bound, not the whole system.

The skill also records which code each check covers and the commit where the check last matched it. Merges and refactors that skip the skill can leave the check passing on a description of code that's gone. After them, run [maintain-formal-verification-skill](../../skills/maintain-formal-verification-skill/SKILL.md). It updates the verification from the code, reruns it, shows that each updated check can still fail, and tells you whether each failure is drift in the verification or a bug in the code.

A project formal verification skill sits alongside `verify-<app>` across daily delivery and independent PR verification. Whenever a change touches `covered code` or guarded state, invoke every matching project formal verification skill alongside `verify-<app>`, sync the model, formal verification harness, and coverage record in the PR (leaving `sync commit` under [maintain-formal-verification-skill](../../skills/maintain-formal-verification-skill/SKILL.md) rules), prove broken-variant failure after model updates, and record the check command, result, bounds, assumptions, and [statechart](../../skills/statechart/SKILL.md) output in PR `## Verification`. During Autopilot and Shipping, the independent read-only PR verifier reruns matching formal verification skills at the PR head SHA and inspects the diff against the model, formal verification harness, and coverage record so stale checks or unapproved weakenings fail before merge.

## Show the behavior as a statechart

A counterexample in model terms convinces you. The PM or designer who owns the behavior needs to see it in their terms. Run:

```text
/statechart what the user sees when they edit a note offline
```

[statechart](../../skills/statechart/SKILL.md) draws a Mermaid statechart of what the user sees, generated from a TLA+ model, so the picture and the checked model can't drift apart. The reader's rules ("you never see Synced while you're offline") become invariants. The chart marks each state that breaks a rule, and the report gives the shortest path to it in the reader's words. Before the hand-off, the agent reproduces each bug path in the real code, so a modeling error doesn't reach the reader as a bug.

## Open the PR

```text
/mmw-mode open the pr. small ordered commits, evidence in the description.
```

The [Opening a PR playbook](../../skills/mmw-mode/playbooks/opening-a-pr.md) works from a worktree, rebases the work into small landable commits, cleans the diff, writes a one-minute briefing as the body, and opens the PR ready. Its description opens with a small picture of the change, says whether the merge is a one-way or two-way door, and shows each claim before and after. Stacked follow-ups beat a growing branch.

## Drive the PR to merge-ready with Babysit

An open PR starts collecting blockers immediately. Checks fail, reviewers comment, trunk moves. Hand that churn to the [Babysit playbook](../../skills/mmw-mode/playbooks/babysit.md):

```text
/mmw-mode babysit this pr. get it green.
```

Babysit watches the PR on GitHub with `gh` and the bundled watcher, and takes blockers in order: conflicts, review threads, then CI. On a standalone PR branch with no stacked children above, it can perform a clean, conflict-free rebase onto `origin/<base>`; on merge conflicts, stacked parents, or shared branches it reports the branch that needs the rebase and stops. The comment triage is skeptical, because humans and bots file real catches and noise in the same list. A real finding gets a fix, noise gets dismissed with concrete disproof on the thread, and security, privacy, auth, billing, data, or ambiguous concerns escalate to you. When all you want is status, ask smaller and Babysit answers instantly without polling:

```text
/mmw-mode check on pr 123. anything outstanding?
```

Babysit stops at merge-ready. It never merges, even with everything green, because merging is a different decision.

## Land the stack with Shipping

Green is not the same as safe. When you're ready to land, say so:

```text
/mmw-mode land the stack.
```

The [Shipping playbook](../../skills/mmw-mode/playbooks/shipping.md) reuses a valid independent verdict on the current head (or unchanged `git patch-id`), or dispatches one fresh read-only verifier per unverified PR before it lands. For runtime or product code and `covered code`/guarded state, the verifier runs `verify-<app>` alongside every matching project formal verification skill at equal weight; for docs, skills, or config changes without a runtime surface, it runs independent `scripts/check` plus a diff and acceptance-criteria audit. Then Shipping lands only the contiguous verified run from the bottom, one PR at a time with `gh pr merge --merge`, checks child PRs for `Closes #` after parent merges, cleans up merged local worktrees with `scripts/worktree finish`, and reports the first PR that breaks the chain. A verified PR sitting above an unverified one waits, because merging it would pull the gap in underneath.

## Build an install package with Release an install package

Landing a PR does not put an installer in anyone's hands. For a product that ships as an Electron shell plus a compiled Python backend, ask for the package:

```text
/mmw-mode build the installer from this branch.
```

The [Release an install package playbook](../../skills/mmw-mode/playbooks/release-an-install-package.md) refuses a dirty tree, because the build machine receives only `git archive HEAD`. It builds a package for each product the change touched, checks that every package in the set came from the same inputs, and stops for you to install and try it. A package passes when you say it installs and runs. The [exe-release](../../skills/exe-release/SKILL.md) skill holds the release engine and the release manifest that declares each product. A product that no release manifest names yet starts at [new-product.md](../../skills/exe-release/references/new-product.md).

Next: [Run work while you sleep](./07-overnight.md).
