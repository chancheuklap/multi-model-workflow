---
name: maintain-formal-verification-skill
description: "Sync a formal verification skill with code changes and separate verification drift from bugs. Use for \"is the model still true to the code\"."
---

# Maintain a formal verification skill

A formal check proves a property of what it describes. When the code changes and the verification does not, the check can keep passing while it describes code that no longer exists. That pass is the dangerous case, because it looks like a proof. This skill is the upkeep loop for a formal verification skill that [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md) generated (`formal-verify-<area>` by default), or for any differently named project-local skill that runs a model checker, prover, or code-level verifier against named code. The project-local skill handles a change that an agent makes while it uses that skill. This skill handles the changes that skipped it: merges, edits made without the skill, and drift that builds up across many commits.

For a Shipping assignment, check the supplied coverage gaps and reuse evidence that establishes what the check describes on that revision.

## Outcomes

Give each check one outcome, and say which:

- **in sync**: no change since the last sync alters what the check describes, and the check passes.
- **updated**: the code changed, the verification now describes the new code, and the check passes.
- **bug**: the verification describes the current code, and the code breaks the property. This is a finding about the code. It is not drift.
- **blocked**: the check could not be brought back in line or could not run. Say exactly why.

A check can be both updated and bug: the update makes the verification describe the code again, and then the property fails on it.

## Edit scope

On a read-only assignment, report corrections for the caller to assign. When assigned to write, edit only the verification: models, harnesses, property files, and the verify skill itself. Never edit product code during a run, unless the user asks you to. When a property fails on the current code, do not weaken the property or the model to make it pass. Report the failure.

## Write-side contract

The writer assigned to update formal verification for affected `covered code` or guarded state applies these requirements.

1. Sync the `model`, `formal verification harness`, and `coverage record` in the PR for moved, split, renamed, or newly guarded code. Leave `sync commit` un-advanced inside an open PR because pre-merge SHAs are not settled on trunk.
2. Change a `property` only for an `intended change to a promise` backed by cited evidence (doc comment, tests, changelog, or commit message).
3. Prove `broken variant` failure after any `model` or `formal verification harness` update so the check is proven able to fail rather than passing vacuously.
4. Rerun the `formal check` until it passes, and record the command, result, `bound` and `assumption` values, `broken variant` check, and [statechart](../statechart/SKILL.md) output for TLA+ models in PR `## Verification`.

Use the pass below to distinguish drift from a product bug. Rerun after correcting verification drift. If the formal check exposes a property violation or required proof remains blocked, stop and report it to the caller with the evidence.

## Pass

1. **Find the checks.** Check `formal-verify-*` in the project's skills directory first, and also find any differently named formal verification skill by what it does (a project skill that runs a model checker, a prover, or another verifier against named code). Read each one you find, or the one the user named. For a Shipping assignment, limit this to the checks covering the supplied scope, including checks whose guarded state gained a new writer. For each check, collect the property, the code it covers, the bounds and assumptions, the command that runs it, and the commit where it was last confirmed to describe the code. For a Shipping assignment with no matching skill, return the uncovered scope to Shipping. If no formal verification skill exists, stop and point at [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md). If the skill does not record a sync commit, use the last commit that changed the verification files, and say that you did.

2. **Run it as it is.** Run each check once before you change anything, and record the result, unless a Shipping assignment supplies a saved run that establishes the same result on that revision. A pass here does not tell you that the code is correct. It tells you that the old description still holds. A failure here can be drift or a bug. Do not decide which until step 5.

3. **Read every change to covered code.** Diff the covered files from the sync commit to the current commit, and read each commit message. For an open PR, include the proposed change under review. Also look for code that moved: a covered function that is renamed, split, or moved to another file is still covered code. Also look for new code that touches the state that a check guards, such as a new function that writes the same fields. For each change, decide which of these it is:
   - **No effect.** The change does not alter anything the verification describes, such as formatting, comments, or code paths that the verification does not cover. Check this against the model or harness, not against the commit message.
   - **The verification no longer describes the code.** A step that was one indivisible action is now two, a branch was added or removed, a check moved, a new path reaches the guarded state, or a value now has a different range. The model or harness must change.
   - **The promise changed on purpose.** The change alters what the code promises, and evidence in the change says that this is intended: the doc comment, the tests, the changelog, or the commit message. The property must change, and you must cite that evidence.
   - **The promise may be broken.** The code changed, and no evidence says that the promise changed. Treat a failure that follows as a bug candidate.

4. **Update from the code, not from the result.** Where the verification drifted, change the model or harness so that each changed part again points to code that a reviewer can open, and keep one indivisible step in the code as one step in the verification. Write the update from the code before you rerun, and do not shape it by what makes the check pass. Change a property only for a promise that changed on purpose. Write down the old wording, the new wording, and the evidence. Keep the bounds unless the change makes them wrong. If you must reduce a bound, say so in the report.

5. **Rerun and judge each result.**
   - **Pass:** apply [principle-name-the-silent-failure](../mmw-mode/references/principles/name-the-silent-failure.md), because the check can now pass on a description that has lost the ability to fail. After a model or formal verification harness update, break the new code in a disposable copy the way the property guards against, such as removing a new check or reordering a new step, and confirm that the check catches it. Then drop the break. Retain the evidence for the caller.
   - **Fail:** replay the counterexample against the real code, step by step. If a step cannot happen in the code, the verification is wrong. Fix the verification, and say what was wrong. If every step can happen, it is a bug. Name the commit that introduced it, tell the counterexample as a sequence of steps in the code's own words, and state the harm in one sentence. If a cheap test or reproduction against the real code shows the bug, add it to the report as evidence. Do not commit it to the product code.

6. **Update the verify skill.** Update the code that each check covers, the commands, the bounds, the assumptions, and the sync commit. Set the sync commit to the commit that you checked only after it is a settled integration commit and you have confirmed that the verification describes the code. In an open PR, retain the previous sync commit and record the candidate revision tested in the evidence. Do not move the sync commit for a blocked check, and say so in the report. Then follow the verify skill once as the next agent would, so that you know its steps still run. For a Shipping assignment, reuse applicable saved runs for steps already established on the checked revision.

## Report

Tell the caller, for each check:

- the outcome, and the commits that you read;
- what changed in the verification and why, with a short reason for each change: the code changed shape, or the promise changed on purpose (with the evidence);
- the rerun result, and the break that you used to show the updated check can still fail;
- the command, `bound` and `assumption` values, and [statechart](../statechart/SKILL.md) output for TLA+ models;
- each bug, in plain words: the counterexample as steps in the code's words, the harm, and the commit that introduced it;
- what the verification still does not cover, including new code that it should cover and does not.

Say outright which failures were drift in the verification and which were bugs in the code. For a check that passed before you updated it and fails after, say that the old pass was on a stale description.

For a Shipping maintenance assignment, return the changes and evidence to the caller for delivery. For standalone upkeep, put the verification updates in a change of their own, separate from any product fix. For an authorized standalone PR, use [Opening a PR](../mmw-mode/playbooks/opening-a-pr.md) and continue in [Shipping](../mmw-mode/playbooks/shipping.md) only when delivery beyond opening the PR is authorized.
