# Read Before You Conclude

Read enough of the source and its callers to support the claim. Separate what you observed from what you inferred.

- For a single fact, read the relevant passage. For a local edit, include its callers. Read the whole file when the contract spans it.
- For authorization, role transitions or shared invariants, trace the complete path, including handoffs and resumes.
- If evidence is incomplete, identify the gap and leave unsupported conclusions open. For bulk reads, use [principle-guard-the-context-window](guard-the-context-window.md) to manage volume without losing required coverage.

Use [principle-prove-it-works](prove-it-works.md) when a claim depends on an actual result.
