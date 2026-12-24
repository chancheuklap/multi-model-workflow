---
name: no-prose
description: "Audit unstructured agent-facing prose, implement approved changes, or run explicitly requested blinded ablation. Use for /no-prose."
---

# No prose

Audit unstructured agent-facing text in scope. For an audit alone, report findings and proposed changes after Step 1 and stop. Use Step 2 for authorized edits. Run Steps 3–4 only for an explicitly requested experiment.

Scope defaults to the repository root, or to the directories and files the caller names.

## 1. Inventory and classify

List every unstructured agent-facing file in scope, including `AGENTS.md`, `CLAUDE.md`, `.agents/skills/**`, `.cursor/rules/**`, `.cursor/skills/**`, and architecture or spec docs. For multi-file edits, record each file's byte size and total bytes before and after edits. Classify each individual claim, not just whole files, into restates code or types, mechanically enforceable, or irreducible judgment call.

## 2. Enforce first and delete dead prose

Enforce every lesson at the highest **level of enforcement** within the approved scope, following [correct](../correct/SKILL.md#core-rule) and [writing-for-agents](../writing-for-agents/SKILL.md#pruning).

1. Delete redundant wording that restates code, types, package scripts, or rules an existing linter or compiler check already enforces.
2. Convert remaining mechanically enforceable claims in scope into types, typed APIs, lints whose error messages name the replacement, or tests. Verify each new check fails on a real violation, then delete the replaced prose completely. Never leave duplicate prose beside the check.
3. Never delete an operational, runtime, or security rule based on a speculative sketch for code you did not inspect or edit. Keep operational, risk, and policy guardrails until real enforcing code exists and passes verification.
4. Shrink always-on root files such as `AGENTS.md` and `CLAUDE.md` to concise survivors that checks cannot catch. Keep task-specific judgment calls in on-demand skills or path-scoped rules instead of moving them into always-on root files.

If the requested edits complete the task, zero prose survives Step 2, or you are reviewing a single short file whose only survivors are concise unencodable operational or policy guardrails, stop here and reply concisely without adding an ablation section or byte-count ceremony.

## 3. Run a blinded ablation eval on surviving prose

Follow the [Eval playbook](../mmw-mode/playbooks/eval.md) for blinding and grading hygiene.

1. Pick 1 or 2 representative real tasks from the repository, each with an objective rubric and automated stress or probe tests.
2. Pre-register the prune rule before running any arm. For example, drop the larger text set unless its median beats the smaller set by at least 2 points with no probe regressions.
3. Run 3 fresh isolated replicates per condition on clean commits that differ only in the text under test:
   - Condition A has the full current instructions and skills.
   - Condition B has domain-only instructions.
   - Condition C has minimal root instructions only, with zero skills and zero extra docs.
4. Audit every run's raw transcript for actual file opens and leaks. Distinguish files the agent actually opened from files merely sitting in the system prompt, and flag any cross-condition read of git history, sibling branches, or other runs.
5. Grade blinded diffs and built artifacts only. Strip branch names, commit SHAs, and agent notes before grading. Score with automated probe tests plus a separate judge model from another vendor, counterbalancing order for pairwise comparisons.

## 4. Report, prune by the rule, and encode failures

1. Report the scorecard across Conditions A, B, and C with medians, replicate spreads, probe pass rates, and byte sizes before and after.
2. List every doc and skill that was never opened, every leak or blinding defect found in transcripts or artifacts, and every case where extra text helped or hurt.
3. Report every doc, rule, or skill that fails the pre-registered prune rule. Apply the deletions the operator has authorized.
4. For each recurring failure mode seen across replicates, propose a test, type, or lint and implement approved changes.
