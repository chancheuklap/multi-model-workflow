# Merge preparation

Read this when target or head movement, a conflict, or a proposed gate change raises a question about evidence applicability. Use the previous and current heads and target tips, differences between them, and any change in check selection. Return the impact and evidence to the calling submission, verification handoff or landing step.

When the target moved from the verified base, inspect everything landed since that base and apply the matching case.

- **Unrelated changes.** With no conflict or overlap with touched files, callers, dependencies, or check configuration, reuse the applicable evidence and prepare against the current target.
- **Changed callers or dependencies.** With a conflict-free result and no changed check selection or non-lockfile overlap, run affected checks on the merge result. For a lockfile changed on both sides, require a frozen install on the merge result and the same resolution of the packages the PR changes. The passing install checks the actual lockfile that would land.
- **Conflict, other touched-file overlap, changed check selection, or failed merge-result check.** In Autopilot have the PR owner resolve the conflict once. Apply the required automated gates to the resulting combination. Report any remaining conflict without starting a review loop. Standalone Shipping uses the same impact and evidence rules with its authorized writer.

To refresh readiness on an unchanged head before Verify, the owner submits with the prepared target and evidence from that assessment. With Autopilot `land`, a prepared combination on the same verified head uses `--prepared-target <sha>` and `--merge-evidence <url>`.

For a repaired delivery on a new head, the same owner updates the resolution using the original source and current readiness. Never reopen Verify.

After a clean rebase, carry a verdict only when the criteria are unchanged and the rebased tree exactly matches the old verified head merged onto the new base. For native delivery, compare the rebased tree to the result of `git merge-tree --write-tree <new-base> <verified-head>` after a successful, conflict-free command. Tree equality preserves meaningful whitespace, file types, and binary changes. Require passing `scripts/check` and fresh evidence for behavior, callers, or formal obligations the new base affects. For a ticket delivery, the coordinator confirms those facts and passes `--carry-verdict --workspace <assigned-checkout> --prepared-target <sha> --merge-evidence <url>` to `land`. For a standalone native delivery, retain the same evidence in the native assignment record. If the evidence no longer supports the landing, record an `invalidated-pass` pause and escalate that scope. Target movement alone spends no repair or Verify.

For a removed check, reduced coverage, or other proposed gate relaxation, require independent proof and the coordinator's fresh authorized countersign on the ticket or PR. Required forge approvals still apply. Remove disabling or soft-failing of valid checks. When the effect is disputed, apply [Assess reported findings](assess-findings.md) to establish the actual effect before deciding a remedy.

Return the original and current revisions, which evidence carries, any new check results, and any remaining blocker. The calling step owns authorization and records or refreshes readiness or landing.
