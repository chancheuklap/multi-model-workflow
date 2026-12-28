# ADR 0021: Query the ticket frontier and reconcile launches before admitting work

[Execution ticket #2014](https://github.com/chancheuklap/multi-model-workflow/issues/2014) · [Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007)

GitHub's native issue dependencies can span repositories. GitHub may record a merge without closing the corresponding issue, and human or read-only work may finish without a pull request. A ticket label records who can act next. Delivery comes from verified Git and PR evidence plus closure, or from the recorded and confirmed non-code result. The query reads every relevant page and leaves uncertain dependency judgments with the coordinator.

Native launch responses can be lost. A child can return a report while its slot remains occupied. Some hosts offer no explicit close operation. Keep an outstanding launch in the existing assignment record until its start or non-start is confirmed. Track report collection, writer shutdown and available capacity independently. Follow observed native capacity and preserve a way to finish active work before admitting another PR owner. Use the same retained identity records to protect branch ownership and account for outstanding work when native slots are unknown. Resolve those records before treating a pickup as an empty start.

The queue uses GitHub, Git and host facts, with optional disposable query snapshots. The admission planner returns one action. The coordinator authorizes and records writes and launches, while native host tools decide whether a launch can run. A reloaded coordinator reconciles those records. One coordinator owns each ticket and writes its pending claim before launch. There is no service or separate task store.
