# Forensics

**You own the diagnosis. Ground it in a real runtime capture or profiling artifact, not theory from source.** The deliverable is a cited diagnosis, not a fix.

1. **Acquire or load the artifact.**
   - **Live symptom (leak, idle-CPU spin, glitch):** capture the live signal on the affected surface using the project's `verify-<app>` ([verify-this](../verify-this/SKILL.md) if none matches): a CPU profile, heap snapshot, or CDP trace.
   - **Existing capture (`.cpuprofile`, `.json.gz`, spindump, heap snapshot):** treat the artifact as a fixed dataset; identify its format and load it with generic tooling rather than re-running.
2. **Reduce the artifact to the smoking gun.** For large artifacts, transform raw traces or heap dumps into a queryable form (such as sqlite or a focused parser script) and dispatch a fresh read-only subagent to parse them, keeping the reduced finding in the main thread ([principle-guard-the-context-window](../principle/GUARD-THE-CONTEXT-WINDOW.md)). Locate the hot path, the retainer chain from the leaked object to a GC root, or the thread stuck on-CPU or blocked and its wait reason.

   Before native dispatch, use the `Reader` row of `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). When a count, share, or duration supports a performance inference, apply [principle-explain-the-number](../principle/EXPLAIN-THE-NUMBER.md). For an existing capture, limit performance claims to the supplied measurement evidence and mark missing measurement context as unknown. If a reader is assigned, include both instructions in the brief.
3. **Confirm the mechanism and attribute to source** per [principle-fix-root-causes](../principle/FIX-ROOT-CAUSES.md). For a live symptom, inject cheap instrumentation (such as CDP eval or a live probe) to prove the mechanism before believing it. For a captured artifact, diff paired before/after captures when available (otherwise mark the finding as the strongest supported hypothesis). Map the hot frame or allocation site to file, symbol, and line; if symbols are missing, state that plainly.
4. **Hand back a cited diagnosis** with no fix unless asked. Route to [diagnosing-bugs](../diagnosing-bugs/SKILL.md) or [perf-issue](SKILL.md) once the cause is known.

**Reply:** the signal or artifact and format, the reduced finding, how you confirmed the mechanism (or whether a paired capture confirmed it), the source location, and artifact paths.
