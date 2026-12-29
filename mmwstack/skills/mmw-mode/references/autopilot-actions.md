# Run Autopilot operations

Run `node "<mmw-mode-dir>/scripts/autopilot.mjs" <operation>`. Use `--help` for the command forms. Resolve the directory from the active installation or Cloud package. Use the [active host route](../../host-dispatch/SKILL.md#host-references) at the native boundary. On Codex App check the native profiles once per unchanged configuration. On Cloud use `--environment cloud` or the package's environment binding.

## Admit work

The root coordinator runs `next <ticket-url> --authorize` within the current operator grant. For code supply `--base <assigned-trunk>`. Pass multiple authorized tickets at queue discovery. For an ordinary event pass the affected ticket and the authorized direct dependents, using the observed host capacity when available. Check for outstanding native assignments before trying an unknown-capacity launch.

A ticket with a read-only Owner goes through the configured reader. The command checks retained prerequisite deliveries against their linked PR, original verifier publication and confirmed trunk history. Use the returned task name unchanged. Review the configured role, model and effort and launch fresh siblings natively. Where the command cannot prepare a native spawn, use the returned short brief through the active host's adapter. Reconcile a lost or refused launch by task name before retrying. Use `--never-started <task>` only after confirming non-start and no outstanding writer. [Admission](../../host-dispatch/references/admission.md) handles capability gaps, stopped writers, transfer, shutdown and pending nested work. Retain the previous claim if any required fact is unknown.

## Accept owner delivery

Run the owner's `ready` receipt's `receive` command with `--owner <native-sender> --authorize`. For an early opening or a missing receipt, use `receive <pr-url> --ticket <ticket-url>` with the same sender and grant, and `--check-record <path>` if the original record is accessible. The command records Handoff and reserves a verifier when ready. If the host is full, collect or release a settled assignment and repeat on a capacity event.

Give the verified publication URL and the actual native verifier that returned it to `land`. After a failure, use those two facts with `receive` to retain the verdict, [assess it](assess-findings.md) and use `--repair` only for an authorized consolidated repair. The command preserves the check and repair limits. Reconcile a missing publication or start through the same native assignment and the PR. Never infer independence from the forge account or a marker alone. [Verification limits](verification-limits.md) covers ambiguous starts and terminal escalation.

## Owner fallback

For an owner brief without a command, run `start <ticket-url> --assignment <native-task>` with the assigned `--workspace` and `--environment cloud` on Cloud.

## Land and recover

In [Shipping](../playbooks/shipping.md), run the verifier's `land` command with `--verifier <native-sender> --authorize`. For recovery without that command, use `land <pr-url> --publication <comment-url>` with the same sender and grant and `--ticket` for a ticket delivery. Add `--queue <authorized-parent-url>` to discover the ticket's authorized direct dependents in the same repository. Use `--next <ticket-url>` for individually authorized dependents on the same assigned target. Use `--require-deployment "<workflow-name>"` to gate dependents on that workflow succeeding. Use `--require-watch` when every workflow must succeed. A skipped or missing required workflow holds its dependents. A reserved PR pauses at its operator gate. A moved target, changed acceptance, lowered gate or contested proof goes to [Merge preparation](merge-preparation.md). To refresh readiness on an unchanged head before Verify, the owner submits with the prepared target and evidence from that assessment. For a verifiable target change after PASS, pass the exact `--prepared-target <sha>` and the `--merge-evidence <url>` for the current combination. The original publication still binds the head and a changed target cannot spend another Verify.

If a landing is interrupted, repeat the same operation. Use `--confirmed-unmerged` only when the previous attempted write is known to have settled without a merge. When a watch remains pending, revisit on a change or the existing wake. Use `--release` to ask for the exact native release action and `--released <owner>` only after the host confirms release. Follow [Post-merge progress](post-merge-progress.md) for watch exceptions and safe workspace cleanup. With limited shell access, apply the same authority and original evidence through native tools. A missing capability leaves that operation pending.
