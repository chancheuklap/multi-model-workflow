# Build the Lever

When mechanical, repetitive, batch, or multi-round work is cheaper or safer as a tool (a codemod, script, generator, or rerunnable check) than by hand, reuse or build the tool instead of repeating edits manually.

- Use a representative input with a known expected result. Work one example by hand if needed. Run the tool on the original input and compare the result with that expectation.
- For a reusable write tool, verify that rerunning leaves the intended result unchanged. A one-time migration can instead reject repeat execution before writing. Check that it leaves completed state intact.
- A deterministic tool beats fan-out. Use delegates for the judgment a script cannot supply.
- Apply [principle-start-from-what-exists](start-from-what-exists.md) before building a tool. If a new script is needed, build the smallest one that does or proves the job, never a framework.
- Commit the tool when required by the task or needed for future reuse, handoff or audit. Keep the evidence needed to verify the result even when the tool is disposable.
