# Assess findings at the decision

[Execution ticket #2037](https://github.com/chancheuklap/multi-model-workflow/issues/2037) · [Route integration #2020](https://github.com/chancheuklap/multi-model-workflow/issues/2020)

An interrupted cleanup, conflicting check results, and missing independent proof call for different actions. An isolated test can expose a real failure if it demonstrates a supported path and an affected requirement. Missing evidence still holds the action that needs it.

[Assess reported findings](../../mmwstack/skills/mmw-mode/references/assess-findings.md) owns the decision. Verifiers and reviewers apply it before publishing a blocker. PR owners, standalone callers and coordinators apply it when a reported finding could change a repair, pause or landing. Use the existing evidence first and keep the publisher's original verdict and attempt history under [ADR 0020](0020-autopilot-verification-opportunities.md). The decision adds no mandatory pass through an extra reviewer.

For Herdr, a parent process can exit while a linked child can still write. The [Home adapter's close and resume decision](https://github.com/chancheuklap/cheuk-home-repo/issues/576) supplies writer shutdown evidence. The [AGY release reference](../../mmwstack/skills/host-dispatch/references/agy-lifecycle.md#confirm-writer-shutdown-and-release) tells callers how to use that evidence while retaining an unresolved claim. Keep the shared handoff in host-dispatch and the confirmation mechanism in the Home Repo.
