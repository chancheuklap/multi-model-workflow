# Explain the Number

## Plain counts

Plain counts (PRs, files, items) need only a source check. Verify what was counted.

## Existing results

When reporting an existing measurement in a summary or review, keep its run count, spread, and limiter with the number (or mark them unknown) without re-running. For an eval, give the tasks and models instead of a limiter. If the evidence cannot support a choice, name the gap. Follow the active verification workflow for any required fresh proof.

## New performance measurements

For a performance number, run the [benchmark-checklist](../../../benchmark-checklist/SKILL.md) skill. For comparisons, **Ask "why not double?"** For a ballpark the user explicitly requested, follow the checklist’s one-run exception.

## New model evaluations

As coordinator, set the decision threshold and expected variation before trials. For an eval result, read each trial's output. Check claims about which instructions a candidate followed against its execution record. Ask whether every run did the task, whether the gap holds across trials and models, and whether the scenario matters. Limit the conclusion to the scenarios and models the trials cover. Report spread and dropouts. Distinguish missing evidence from a failed task. Treat gaps within noise as inconclusive.

The Eval judge uses only the supplied rubric and anonymized outputs.
