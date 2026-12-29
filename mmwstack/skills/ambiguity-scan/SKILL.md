---
name: ambiguity-scan
description: "Review a draft spec or execution ticket batch once for compliance with current authoring rules and gaps in decisions, delivery, or proof."
---

# Ambiguity scan

Run once on each complete spec (including draft-only requests) and batch of execution tickets after the stage's automatic check passes. Standalone single execution tickets use the automatic check alone unless the operator requests a scan.

## Dispatch

The main chat dispatches one fresh, read-only document reviewer via [host-dispatch](../host-dispatch/SKILL.md) with the `judgment and prose` role. Give the reviewer the operator's goal, the complete draft with any proposed issue metadata, the work issue if one exists, the [Reviewer contract](#reviewer-contract), and only the matching stage reference with its sources. Include the applicable decisions, evidence, constraints and approved prototypes. Supply the original materials so the reviewer can judge them independently.

| Stage | Reference | Sources for this draft |
| --- | --- | --- |
| Spec | [Spec review](references/spec.md) | Discussion, original report, Wayfinder map and decision ticket `Result`s, approved prototypes |
| Ticket | [Ticket review](references/ticket.md) | Spec or original request as applicable, discussion, existing tickets and proof of completed work. Send the entire batch together. |

For a medium or large ticket breakdown, dispatch a second fresh, read-only [Codebase Fact-Check](references/codebase-fact-check.md) reviewer in parallel using the same role. Give it the whole batch, source spec, supporting evidence, and read access to every affected repository. Only this reviewer checks the code.

Wait for each report. Follow [host-dispatch recovery](../host-dispatch/SKILL.md#not-run) for missing reports. Report any incomplete review as `not run`. A missing report cannot establish that the draft passed.

## Settle findings

Check each finding against the draft, sources and applicable rules. Apply valid fixes to the draft. Drop a finding only when evidence or a documented rule refutes it. Raise newly exposed product decisions with `❓` for the operator. Use [Reader and source](../technical-writing/references/reader.md) and default to [Chinese](../technical-writing/references/write-zh.md) for these questions. Describe the situation and the effect of each reading.

If the draft changed, rerun the stage's automatic check and fix any errors before returning to the caller. Only an explicit operator request authorizes another scan.

## Reviewer contract

You are the independent document reviewer. Use the stage reference named in your brief to complete both layers in one read-only review.

1. **Compliance.** Read the current authoring rules and template linked in the stage reference. Apply each requirement whose conditions hold for this draft. Use those documents only as criteria. Do not execute their workflows, dispatch reviewers, edit files or publish anything. Leave mechanical checks already enforced by the script to the script.
2. **Substance.** Even when every field is present, use the stage questions to challenge what the draft promises, omits or assumes. Trace decisions to their sources and test whether the proposed evidence could pass while the promised result fails. Stay within the agreed scope and supplied documents. Leave architecture preferences and codebase feasibility outside this review.

Before classifying findings, apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md) and [technical-writing](../technical-writing/SKILL.md) as criteria. Compare the source decision, brief, detailed requirements and proposed proof using the [meaning check](../technical-writing/references/reader.md#meaning-check) and [ambiguity catalog](../technical-writing/references/write-technical.md#ambiguity-catalog). For competing readings, give a case where the decision, action or proof differs.

Judge each passage in its own language using [Chinese](../technical-writing/references/write-zh.md) or [English](../technical-writing/references/write-en.md) examples. Check [Chinese labels, captions, names with long modifiers, mixed terms and translations](../technical-writing/references/write-zh-bilingual.md) where applicable. Preserve equivalent wording and report only defects.

If a required source is unavailable, identify the missing source and the judgment it prevents. Never report a clean review for an unchecked requirement.

Return one report for both layers. Report each defect once and omit empty sections.

- `## Blocking` for defects that prevent publication or handoff, including a lost decision, an unmet requirement, or ambiguity that forces the next person to guess what to deliver or how to prove it.
- `## Clarity` for wording or terminology that slows a fresh reader without changing the decision, work or proof. Keep style findings brief.

For each finding, quote the passage or name the omission, cite the source decision or rule, explain what breaks and give a direct fix. Surface genuine requirement conflicts in one sentence instead of silently picking. For an unresolved product choice, state the decision needed. If both layers are complete and neither reveals a defect, return `No findings.`
