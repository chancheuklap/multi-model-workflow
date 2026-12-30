---
name: maintain-formal-verification-skill
description: "Sync a formal verification skill with code changes and separate verification drift from bugs. Use for \"is the model still true to the code\"."
---

# Maintain a formal verification skill

A formal check proves a property of what it describes. When the code changes and the verification does not, the check can keep passing while it describes code that no longer exists. That pass is the dangerous case, because it looks like a proof. This skill is the upkeep loop for a formal verification skill that [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md) generated (`formal-verify-<area>` by default), or for any differently named project-local skill that runs a model checker, prover, or code-level verifier against named code. The project-local skill checks a revision and describes its coverage. Use this maintenance method to correct missed updates and accumulated drift. For a Shipping assignment, check the supplied coverage gaps and reuse evidence that establishes what the check describes on that revision.

## Outcomes

Give each check one outcome, and say which:

- **in sync**: no change since the last sync alters what the check describes, and the check passes.
- **updated**: the code changed, the verification now describes the new code, and the check passes.
- **bug**: the verification describes the current code, and the code breaks the property. This is a finding about the code. It is not drift.
- **blocked**: the check could not be brought back in line or could not run. Say exactly why.

A check can be both updated and bug: the update makes the verification describe the code again, and then the property fails on it.

## Edit scope

On a read-only assignment, report the corrections for the caller to assign. When assigned to write, edit only the verification: models, harnesses, property files, and the verify skill itself. Never edit product code during a run, unless the user asks you to. When a property fails on the current code, do not weaken the property or the model to make it pass. Report the failure.

## Pass

1. **Find the checks.** Check `formal-verify-*` in the project's skills directory first, and also find any differently named formal verification skill by what it does (a project skill that runs a model checker, a prover, or another verifier against named code). Read each check matching the assigned scope, including checks whose guarded state gained a new writer. For a whole-project audit, read each one you find. For each check, collect the property, the code it covers, the bounds and assumptions, the command that runs it, and the commit where it was last confirmed to describe the code. If none covers the target, return the gap to the caller or use [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md) when creation is authorized. If the skill does not record a sync commit, use the last commit that changed the verification files as the audit starting point, and say that you did.

2. **Run it as it is.** Before editing, use an applicable saved run or run each check once and record the result. A pass here does not tell you that the code is correct. It tells you that the old description still holds. A failure here can be drift or a bug. Do not decide which until step 5.

3. **Read every change to covered code.** Diff the covered files from the sync commit to the revision under audit, including the proposed change in an open PR, and read each commit message. Also look for code that moved: a covered function that is renamed, split, or moved to another file is still covered code. Also look for new code that touches the state that a check guards, such as a new function that writes the same fields. For each change, decide which of these it is:
   - **No effect.** The change does not alter anything the verification describes, such as formatting, comments, or code paths that the verification does not cover. Check this against the model or harness, not against the commit message.
   - **The verification no longer describes the code.** A step that was one indivisible action is now two, a branch was added or removed, a check moved, a new path reaches the guarded state, or a value now has a different range. The model or harness must change.
   - **The promise changed on purpose.** The change alters what the code promises, and evidence in the change says that this is intended: the doc comment, the tests, the changelog, or the commit message. The property must change, and you must cite that evidence.
   - **The promise may be broken.** The code changed, and no evidence says that the promise changed. Treat a failure that follows as a bug candidate.

4. **Update from the code, not from the result.** Where the verification drifted, change the model or harness so that each changed part again points to code that a reviewer can open, and keep one indivisible step in the code as one step in the verification. Write the update from the code before you rerun, and do not shape it by what makes the check pass. Change a property only for a promise that changed on purpose. Write down the old wording, the new wording, and the evidence. Keep the bounds unless the change makes them wrong. If you must reduce a bound, say so in the report.

5. **Judge each result.** Rerun the affected checks when the verification changes.
   - **Pass:** apply [principle-name-the-silent-failure](../mmw-mode/references/principles/name-the-silent-failure.md), because the check can now pass on a description that has lost the ability to fail. After a model or harness update, use a disposable copy to break the code the way the property guards against, such as removing a new check or reordering a new step. Confirm that the check catches it, retain the evidence, and discard the copy.
   - **Fail:** replay the counterexample against the real code, step by step. If a step cannot happen in the code, the verification is wrong. Fix the verification, and say what was wrong. If every step can happen, it is a bug. Name the commit that introduced it, tell the counterexample as a sequence of steps in the code's own words, and state the harm in one sentence. If a cheap test or reproduction against the real code shows the bug, add it to the report as evidence. Do not commit it to the product code.

6. **Update the verify skill.** Update the coverage record, commands, bounds and assumptions. Exercise changed skill steps as the next agent would and reuse evidence from steps already run on the checked revision. In an open PR, retain the previous `sync commit` and record the candidate revision tested in the evidence. Advance `sync commit` only to a settled integration commit after confirming the corresponding coverage is in sync on that commit. A blocked check keeps its previous `sync commit`.

## Report

Tell the caller, for each check:

- the outcome, and the commits that you read;
- what changed in the verification and why, with a short reason for each change: the code changed shape, or the promise changed on purpose (with the evidence);
- the command, result, bounds and assumptions, broken-variant result when applicable, and [statechart](../statechart/SKILL.md) output for TLA+ models;
- each bug, in plain words: the counterexample as steps in the code's words, the harm, and the commit that introduced it;
- what the verification still does not cover, including new code that it should cover and does not.

Say outright which failures were drift in the verification and which were bugs in the code. For a check that passed before you updated it and fails after, say that the old pass was on a stale description.

Return product bugs as findings. For a Shipping maintenance assignment, return the changes and evidence to the caller for delivery. For proven standalone corrections with PR authorization, use [Opening a PR](../mmw-mode/playbooks/opening-a-pr.md), then continue in [Shipping](../mmw-mode/playbooks/shipping.md) when delivery beyond opening the PR is authorized.
