# Verify the result and open a PR

"It compiles" is not evidence. The [principle-prove-it-works](../../skills/mmw-mode/references/principles/prove-it-works.md) makes the agent check the real artifact before it reports success, and your job is to make "the real artifact" checkable. This page covers stating a finish condition, vetting a measured number, generating a verification skill for your app, formally verifying a property tests rarely reach, opening the PR, and driving it to merged.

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

The independent PR verifier checks the proposed revision against the original requirements. The verifier reuses evidence that still applies and uses `verify-<app>` to check changed runtime behavior that needs proof.

Treat the verification skill as infrastructure, not a one-off. Commit it, so every person and every agent on the team drives the app the same way. Then [principle-build-the-lever](../../skills/mmw-mode/references/principles/build-the-lever.md). When agents keep writing throwaway scripts to click through the app, ask for a small control CLI that the skill calls instead. Agents spend fewer tokens, and every run becomes repeatable. A CLI that agents use well has these traits:

- A few composable commands, each doing real work, rather than many thin ones.
- A `--dry-run` option on anything destructive.
- Subcommands that reveal features gradually instead of all at once.
- Error messages that say what to do instead.
- Rich `--help` text.
- Machine-readable output, such as JSON.

While you're there, make the dev setup repeatable too: seeded data, test users, and one command that brings the environment up the same way every time.

## Keep the verification skill honest

As part of final delivery, Shipping checks whether the changed user paths need updates to the verification skill. To request a full feature-map audit on its own, run:

```text
/maintain-verification-skill
```

[maintain-verification-skill](../../skills/maintain-verification-skill/SKILL.md) compares feature descriptions with the source and checks their paths in the running app. A full audit covers every mapped feature. During Shipping, the work covers the affected features and any shared verification tools the change touches. The agent reuses evidence that still applies. `clean` means the evidence covers the scope and the skill is current, `changed` means there are proven corrections to the skill, and `blocked` identifies the missing evidence. A product regression is reported separately from any skill correction.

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

The skill also records which code each check covers and the commit where the check last matched it. Merges and refactors can leave a check passing on a description of code that's gone. Shipping checks for affected formal verification coverage. When the skill needs updating, [maintain-formal-verification-skill](../../skills/maintain-formal-verification-skill/SKILL.md) brings the check into sync with the code, shows that each updated check can still catch a broken case, and distinguishes drift in the verification from a bug in the code. The recorded sync commit advances only after the coverage is confirmed against a settled commit on the integration branch.

When a PR touches code or state covered by a formal verification skill, the independent PR verifier runs every matching formal verification skill at the proposed revision alongside the applicable app verification. The verifier compares the change with the model, checker setup, and coverage record to catch outdated checks or unapproved changes to the promise.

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

The [Opening a PR playbook](../../skills/mmw-mode/playbooks/opening-a-pr.md) works from a worktree, prepares small landable commits, and cleans the diff once before the first review. The PR briefing describes the impact and the evidence from checks that ran. The PR opens ready for review unless the task calls for a draft. An open-only request ends with the confirmed PR and its status.

## Check PR status or clear blockers with Babysit

When an open PR has conflicts, unresolved review threads, or checks still running, call the [Babysit playbook](../../skills/mmw-mode/playbooks/babysit.md):

```text
/mmw-mode babysit this pr. get it green.
```

Babysit checks conflicts, then review threads, then automated checks. A clean rebase is available on a standalone PR branch. A conflict or a shared branch that needs updating goes to the authorized writer. When the repository has active PR checks, Babysit watches them. Otherwise it uses the local check record for the revision. You can ask Babysit to handle review threads only. To get a read-only status check with no waiting, ask:

```text
/mmw-mode check on pr 123. anything outstanding?
```

Babysit returns when the requested work is complete or it can name what blocks further progress. The main chat confirms verification and authority to merge in the delivery playbook.

## Deliver a standalone PR or a completed project

Green is not the same as safe. When you're ready to merge, say so in chat:

```text
/mmw-mode ship pr 123.
```

For **one PR**, the [Shipping playbook](../../skills/mmw-mode/playbooks/shipping.md) checks the upkeep needed for that change, then uses existing independent evidence or assigns one verifier. The verifier checks the proposed revision against the original requirements and publishes all findings directly on the PR. After the original writer fixes confirmed findings together, Shipping carries the original verdict and the writer's resolution forward as `REPAIRED`.

For **a project**, [Autopilot-full](../../skills/mmw-mode/playbooks/autopilot-full.md) runs the child tickets through verification, merge into the project branch, and post-merge follow-up. Once the required child results are complete, Shipping reviews the combined changes once, handles findings, and checks upkeep across the whole delivery. The agent then asks for your approval of the checked summary PR. A change to either revision in the proposed merge requires checking the new combination and obtaining approval again.

Shipping checks the app and formal verification skills and the project glossary for changes the delivery requires. For example, a new user path may need a reusable check, and two tickets may need to agree on the same business term. The coordinator reuses evidence that still applies and assigns only the upkeep needed for the changed scope.

After an authorized merge, the coordinator confirms that the expected revisions landed and, for a summary PR, that GitHub merged the approved file contents. The coordinator records the result, follows any required deployment, and releases clean, idle workspaces. If interrupted, the coordinator uses [Session pickup](../../skills/mmw-mode/playbooks/session-pickup.md) to recover the existing merge, result, and watch before resuming delivery.

Next: [Run work while you sleep](./07-overnight.md).
