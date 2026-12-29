# Run Autopilot operations

Run `node "<mmw-mode-dir>/scripts/autopilot.mjs" <operation>`. Use `--help` for the command forms. Resolve the directory from the active installation or Cloud package (`$HOME/.agents/skills/mmw-mode` on Codex App, `skills/mmw-mode` in the package). Before the first operation, use the [active host route](../../host-dispatch/SKILL.md#host-references). Use `--host agy` or `--host native` on those local hosts. On Cloud run from the task repository with `--environment cloud` or the package's environment binding. If calling manually from elsewhere, pass `--project <absolute-project-path>`.

## Admit work

The root coordinator runs `next <ticket-url> --authorize` within the current operator grant. For code supply `--base <assigned-trunk>`. Pass multiple tickets for a batch and `--slots <available>` when native capacity is known. For an ordinary event pass the affected ticket and the authorized direct dependents. Check for outstanding native assignments before trying an unknown-capacity launch. With observed `--slots`, pass `--can-finish <native-task>` only when that running task can finish without another launch. Give needed verifier and nested work priority. Pass `--confirmed-human <prerequisite-url>` only after the coordinator accepts the recorded human result. A closed issue without accepted evidence holds its dependents.

Review the configured role, model and effort. Launch the returned `spawn` with its task name and model settings unchanged. When the command returns a brief, dispatch through the active host adapter with the reserved task name.

Reconcile a lost or refused launch by task name before retrying. Use `--never-started <task>` only after confirming non-start and no outstanding writer. [Admission](../../host-dispatch/references/admission.md) handles capability gaps, stopped writers, transfer, shutdown and pending nested work. Retain the previous claim if any required fact is unknown. On `reconcile-assignment-history`, recover the existing owner and checkout from native and issue records.

## Accept owner delivery

Run the owner's `ready` receipt's `receive` command with `--owner <native-sender> --authorize`. For an early opening or a missing receipt, use `receive <pr-url> --ticket <ticket-url>` with the same sender and grant, and `--check-record <path>` if the original record is accessible. If the host is full, collect or release a settled assignment and repeat on a capacity event. A moved target, changed acceptance, lowered gate or contested proof goes to [Merge preparation](merge-preparation.md).

After a FAIL, run the verifier's `receive` command with `--owner <native-writer> --verifier <native-sender> --authorize` to retain the verdict. Without that command, add `--verifier <native-sender> --publication <comment-url>` to the owner's invocation. [Assess the verdict](assess-findings.md) and use the owner's original `receive` invocation with `--repair` only for an authorized consolidated repair. Resume the original owner with the returned `resolves` link and all supported findings. The owner uses `submit --resolves <link>` for the correction. For a project repair use the allocated review link directly.

On the corrected delivery run `receive` with the original owner. Match the native sender, source and exact readiness receipt. On `finish-repair` await the owner’s resolution. On `repair-ready` continue directly to Shipping. Never launch another reviewer for a correction.

For a missing publication, ambiguous start, terminal escalation or `reconcile-verification-history`, follow [Verification limits](verification-limits.md#reconcile-the-original-scope) with the saved native launch, repair and publication evidence.

## Land and recover

For a repaired delivery, run the returned `land` command with `--authorize` under the current grant. For recovery use `land <pr-url> --ticket <ticket-url> --owner <native-writer> --resolution <owner-receipt-url> --authorize`. Keep `REPAIRED` distinct from a passing verdict.

With a passing publication and the current grant, run the verifier's `land` command with `--verifier <native-sender> --authorize`. For recovery without that command, use `land <pr-url> --publication <comment-url>` with the same sender and grant and `--ticket` for a ticket delivery. Add `--queue <authorized-parent-url>` to discover the ticket's authorized direct dependents in the same repository. Use `--next <ticket-url>` for individually authorized dependents on the same assigned target. Use `--require-deployment "<workflow-name>"` to gate dependents on that workflow succeeding, even while other workflows are pending or failed. Retain other watch outcomes as separate obligations. Use `--require-watch` when every workflow must succeed.

If a landing is interrupted, repeat the same operation. Use `--confirmed-unmerged` only when the previous attempted write is known to have settled without a merge. For pending watches or failed required deployments, revisit on a change or the existing wake. Use `--release` to ask for the exact native release action and `--released <owner>` only after the host confirms release. Follow [Post-merge progress](post-merge-progress.md) for watch exceptions and safe workspace cleanup. With limited shell access, apply the same authority and original evidence through native tools. A missing capability leaves that operation pending.
