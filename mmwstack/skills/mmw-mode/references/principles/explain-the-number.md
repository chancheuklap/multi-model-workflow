# Explain the Number

Applies to performance measurements and eval results. Plain counts (PRs, files, items) need only a source check; when reporting an existing measurement in a read-only summary, keep its run count, spread, and limiter with the number (or mark them unknown) without re-running.

For a new performance comparison:

- **Write the decision before you run.** Name the result that would change it, and the noise floor. Report no measurable difference when the gap is smaller than run-to-run variation. Honor the workflow’s sampling and stopping rules.
- **Ask "why not double?"** Name the resource or code path that bounds the result, from a profile or counters taken during a run. A guess from reading the code is not a limiter.
- **List what else the number could be measuring** (errors, skipped or cached work, code that never ran, an untuned side, noise, a piece too small to matter) and rule out each one with evidence.
- **Keep the run count, the spread, and the limiter with the number.**

For a new performance measurement, run the [benchmark-checklist](../../../benchmark-checklist/SKILL.md) skill. For an eval result, read each trial's output. Check claims about which instructions a candidate followed against its execution record. Ask whether every run did the task, whether the gap holds across trials and models, and whether the scenario matters. Limit the conclusion to the scenarios and models the trials cover.
