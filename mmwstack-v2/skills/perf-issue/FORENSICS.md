# Forensics

**You own the diagnosis. Ground it in a real runtime capture or profiling artifact, not theory from source.** The deliverable is a cited diagnosis, not a fix.

When a principle below applies, call the Skill tool with "principle" and read the named rule in full.

1. **Acquire or load the artifact.**
   - **Live symptom (leak, idle-CPU spin, glitch):** call the Skill tool with the matching project skill (`verify-<app>`) or with "verify-this" if none matches. Capture the live signal on the affected surface: a CPU profile, heap snapshot, or CDP trace.
   - **Existing capture (`.cpuprofile`, `.json.gz`, spindump, heap snapshot):** treat the artifact as a fixed dataset; identify its format and load it with generic tooling rather than re-running.
2. **Reduce the artifact to the smoking gun.** For large artifacts, transform raw traces or heap dumps into a queryable form (such as sqlite or a focused parser script) and dispatch a fresh read-only subagent to parse them, keeping the reduced finding in the main thread (**Guard the Context Window**). Locate the hot path, the retainer chain from the leaked object to a GC root, or the thread stuck on-CPU or blocked and its wait reason.

   Before native dispatch, use the `Reader` row of `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). When a count, share, or duration supports a performance inference, apply **Explain the Number**. For an existing capture, limit performance claims to the supplied measurement evidence and mark missing measurement context as unknown. If a reader is assigned, include both instructions in the brief and tell it to call the Skill tool with "principle".
3. **Confirm the mechanism and attribute to source** per **Fix Root Causes**. For a live symptom, inject cheap instrumentation (such as CDP eval or a live probe) to prove the mechanism before believing it. For a captured artifact, diff paired before/after captures when available (otherwise mark the finding as the strongest supported hypothesis). Map the hot frame or allocation site to file, symbol, and line; if symbols are missing, state that plainly.
4. **Hand back a cited diagnosis** with no fix unless asked. Once the cause is known, suggest `/diagnosing-bugs` or `/perf-issue` for a fix.

**Reply:** the signal or artifact and format, the reduced finding, how you confirmed the mechanism (or whether a paired capture confirmed it), the source location, and artifact paths.
