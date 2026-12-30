---
name: ambiguity-scan
description: "Review a draft spec or execution ticket batch once for compliance with current authoring rules and gaps in decisions, delivery, or proof."
---

# Ambiguity scan

Run once on each complete spec (including draft-only requests) and batch of execution tickets. If the stage has an automatic check, run the scan after it passes. Scan a standalone ticket only when the operator requests it.

## Dispatch

Before dispatch, use the `Document reviewer` row of `~/.agents/mmwstack-models.md` for the active harness (in Codex Cloud, read `mmwstack-models.md` from the `implement` skill). Dispatch one fresh, read-only subagent to review the draft. Give the reviewer the operator's goal, the complete draft with any proposed issue metadata, the work issue if one exists, the [Reviewer contract](#reviewer-contract), and only the matching stage reference with its sources. Include the applicable decisions, evidence, constraints and approved prototypes. Supply the original materials so the reviewer can judge them independently.

| Stage | Reference | Sources for this draft |
| --- | --- | --- |
| Spec | [Spec review](SPEC.md) | Discussion, original report, Wayfinder map and decision ticket resolution comments, approved prototypes |
| Ticket | [Ticket review](TICKET.md) | Spec or original request as applicable, discussion, existing tickets and proof of completed work. Send the entire batch together. |

For a medium or large ticket breakdown, give the same reviewer the [Codebase Fact-Check](CODEBASE-FACT-CHECK.md) and read access to every affected repository. Include the results in the same report.

Wait for the report. Report any incomplete review as `not run`. A missing report cannot establish that the draft passed.

## Settle findings

Check each finding against the draft, sources and applicable rules. Apply valid fixes to the draft. Drop a finding only when evidence or a documented rule refutes it. Raise newly exposed product decisions with `❓` for the operator. Use [Reader and source](../technical-writing/READER.md) and default to [Chinese](../technical-writing/WRITE-ZH.md) for these questions. Describe the situation and the effect of each reading.

If the draft changed and the stage has an automatic check, rerun it and fix any errors before returning to the caller. Only an explicit operator request authorizes another scan.

## Reviewer contract

You are the independent document reviewer. Use the stage reference named in your brief to complete both layers in one read-only review.

1. **Compliance.** Read the current authoring rules and template linked in the stage reference. Apply each requirement whose conditions hold for this draft. Use those documents only as criteria. Do not execute their workflows, dispatch reviewers, edit files or publish anything. Leave mechanical checks already enforced by the script to the script.
2. **Substance.** Even when every field is present, use the stage questions to challenge what the draft promises, omits or assumes. Trace decisions to their sources and test whether the proposed evidence could pass while the promised result fails. Stay within the agreed scope and supplied documents. Leave architecture preferences outside this review. Check codebase feasibility only when assigned the Codebase Fact-Check.

Before classifying findings, apply [principle-self-explanatory](../principle/SELF-EXPLANATORY.md) and [technical-writing](../technical-writing/SKILL.md) as criteria. Compare the source decision, brief, detailed requirements and proposed proof using the [meaning check](../technical-writing/READER.md#meaning-check) and [ambiguity catalog](../technical-writing/WRITE-TECHNICAL.md#ambiguity-catalog). For competing readings, give a case where the decision, action or proof differs.

Judge each passage in its own language using [Chinese](../technical-writing/WRITE-ZH.md) or [English](../technical-writing/WRITE-EN.md) examples. Check [Chinese labels, captions, names with long modifiers, mixed terms and translations](../technical-writing/WRITE-ZH-BILINGUAL.md) where applicable. Preserve equivalent wording and report only defects.

If a required source is unavailable, identify the missing source and the judgment it prevents. Never report a clean review for an unchecked requirement.

Return one report for both layers. Report each defect once and omit empty sections.

- `## Blocking` for defects that prevent publication or handoff, including a lost decision, an unmet requirement, or ambiguity that forces the next person to guess what to deliver or how to prove it.
- `## Clarity` for wording or terminology that slows a fresh reader without changing the decision, work or proof. Keep style findings brief.

For each finding, quote the passage or name the omission, cite the source decision or rule, explain what breaks and give a direct fix. Surface genuine requirement conflicts in one sentence instead of silently picking. For an unresolved product choice, state the decision needed. If all assigned checks are complete and none reveals a defect, return `No findings.`
