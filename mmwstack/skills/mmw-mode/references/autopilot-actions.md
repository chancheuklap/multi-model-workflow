# Run Autopilot operations

Run `node "<mmw-mode-dir>/scripts/autopilot.mjs" <operation>` from the active installation or Cloud package. Use `--help` for arguments. On Codex App run `"$HOME/.agents/scripts/sync-native-agents" --host codex --check` once per unchanged setup. Use `--host agy` or `--host native` on those local hosts. On Cloud run from the task repository with `--environment cloud` or the package binding. For manual calls elsewhere supply `--project <absolute-project-path>`.

## Admit work

Run `next <ticket-url> --authorize` with `--base <trunk>` for code. Use the same base for manual Home worktree starts. Batch tickets at discovery. Reconcile on pickup, changed authorization or gaps. Otherwise supply the affected ticket and authorized direct dependents. Use `--confirmed-human` only after accepting the recorded human result.

Prioritize needed verifiers and nested work. Supply observed free `--slots` and use `--can-finish` only for an occupied task that can release its slot without another launch. With unknown capacity check outstanding native assignments first. On capacity events collect or release eligible children and retry.

Check role, model and effort. Launch the returned fresh siblings natively with unchanged task names and settings. For a brief or unavailable launch use the [host adapter](../../host-dispatch/SKILL.md#host-references). If [AGY](../../host-dispatch/references/agy.md#agy-desktop-app-native-dispatch-preferred-when-available) needs the missing worktree, run the emitted `start` once and pass that exact path to the adapter and the owner's `--workspace`.

Reconcile a refused or lost launch by task name. Use `--never-started` only after confirming non-start and no outstanding writer. Follow [admission](../../host-dispatch/references/admission.md) for transfer, shutdown, capability gaps or nested work. Preserve uncertain claims. Recover an existing owner and checkout from native and issue records on `reconcile-assignment-history`.

## Accept owner delivery

Run the owner's `receive` command with `--owner <native-sender> --authorize`. For early opening or a missing receipt reconstruct it from the PR, ticket and accessible check record. Dispatch the returned verifier. For missing starts or publications and `reconcile-verification-history`, consult the original native assignment, PR and [verification limits](verification-limits.md#reconcile-the-original-scope). Use `--confirmed-new` only for a proven first launch. A shared forge account or free-form comment cannot establish identity or restore attempts. Resolve outside evidence through native Shipping or hold.

On FAIL run the verifier's `receive` with the actual `--owner`, `--verifier` and current `--authorize`. Rerun the owner's `receive` without the publication. On `assess-failure`, [assess the finding](assess-findings.md) before using `--repair` for an authorized consolidated repair. Follow [verification limits](verification-limits.md) for pause and escalation.

## Owner fallback

Without a prepared command use `start <ticket-url> --assignment <native-task>`. Reconcile uncertain ownership or checkout first. Resume the same assignment with `--pickup` and the original `--workspace` if explicitly assigned.

## Land and recover

In [Shipping](../playbooks/shipping.md) run the verifier's `land` with `--verifier <native-sender> --authorize`. Reconstruct a missing command from the original publication, PR and applicable ticket. Use `--queue` for authorized direct dependents of the parent in the same repository or `--next` for individually authorized tickets on this target. Select `--require-deployment` when a named workflow gates dependents or `--require-watch` when all workflows must pass. Track other watch obligations separately.

For target movement, changed criteria, gate relaxation or disputed evidence apply [Merge preparation](merge-preparation.md). After interruption repeat the operation. Use `--confirmed-unmerged` only after establishing the prior write settled without a merge. Revisit pending watches on a change or existing wake. Request native release with `--release` and pass `--released <owner>` only on host confirmation. Follow [Post-merge progress](post-merge-progress.md) for exceptions and cleanup. With limited shell access apply the same authority and evidence through native tools. Leave unsupported operations pending.
