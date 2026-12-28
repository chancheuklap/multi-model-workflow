# Explain the Number

## Plain counts

Plain counts (PRs, files, items) need only a source check. Verify what was counted.

## Existing results

When reporting an existing measurement in a summary or review, keep its run count, spread, and limiter with the number (or mark them unknown) without re-running. For an eval, give the tasks and models instead of a limiter. If the evidence cannot support a choice, name the gap. Follow the active verification workflow for any required fresh proof.

## New performance measurements

For a performance number, run the [benchmark-checklist](../../../benchmark-checklist/SKILL.md) skill. For a ballpark the user explicitly requested, follow its one-run exception. For comparisons:

- **Write the decision before you run.** Name the result that would change it, and the noise floor. After the required samples and checks, stop the comparison when the run-to-run spread is larger than the effect. Report no measurable difference.
- **Ask "why not double?"** Name the resource or code path that bounds the result, from a profile or counters taken during a run. A guess from reading the code is not a limiter.
- **List what else the number could be measuring** (errors, skipped or cached work, code that never ran, an untuned side, noise, a piece too small to matter) and rule out each one with evidence.
- **Keep the run count, the spread, and the limiter with the number.** In a short PR, link that evidence next to the number.

## New model evaluations

As coordinator, set the decision threshold and expected variation before trials. For an eval result, read each trial's output. Check claims about which instructions a candidate followed against its execution record. Ask whether every run did the task, whether the gap holds across trials and models, and whether the scenario matters. Limit the conclusion to the scenarios and models the trials cover. Report spread and dropouts. Distinguish missing evidence from a failed task. Treat gaps within noise as inconclusive.

The Eval judge uses only the supplied rubric and anonymized outputs.
