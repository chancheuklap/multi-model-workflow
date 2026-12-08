---
name: to-spec
description: "Synthesize a discussion or Wayfinder map into a spec on the work issue."
---

# To spec

Use Open in [to-tickets](../to-tickets/SKILL.md#open) to open or reuse the work issue for this spec. When given a Wayfinder map, link it as a source and use a separate work issue for the spec.

This skill takes the current conversation context and codebase understanding and produces a spec. Do NOT interview the user; just synthesize what you already know.

A spec is the text the operator checks before agents build from it unattended: whatever it leaves open, the implementing agent decides alone, and whatever it states is built as written, including what nobody decided. So record decisions rather than make them. An engineering call the sources leave open (a module boundary, a data shape) is yours: make it and mark it "this spec's decision". Use [principle-never-block-on-the-human](../mmw-mode/references/principles/never-block-on-the-human.md) for the decisions the sources leave open. Before publishing, raise any decision only the operator can make. If a new request contradicts a settled goal, architecture, or decision from the sources, do not edit the spec in the same turn; quote both positions in plain text and wait for the operator to resolve the contradiction first. Read a supplied issue with its full body and comments. When the source is a Wayfinder map, follow `Decisions so far` to the relevant decision tickets and read `Result` in their bodies. Read the original report, evidence, approved prototypes and scope exclusions before drafting.

## Process

1. If you have not already explored the codebase, trace the affected area directly or via [research](../research/SKILL.md). Use [principle-anchor-every-reference](../mmw-mode/references/principles/anchor-every-reference.md) throughout the spec, and respect any ADRs in the area you're touching.

2. Use [principle-model-the-domain](../mmw-mode/references/principles/model-the-domain.md) for the domain model. State the conditions and observable result for each behavior the spec settles. Name a particular public interface when the promise is about that interface. Otherwise the implementer chooses the test seam that demonstrates the result.

3. Write the spec as a **Dual-audience** artifact with Two-Layer Separation using the template below. Use [principle-write-for-where-it-is-read](../mmw-mode/references/principles/write-for-where-it-is-read.md), [principle-baseline-is-the-contract](../mmw-mode/references/principles/baseline-is-the-contract.md), and [principle-files-describe-the-present](../mmw-mode/references/principles/files-describe-the-present.md). Apply [principle-everything-at-hand](../mmw-mode/references/principles/everything-at-hand.md) to the top Owner Decision Brief above `---` only. Write all prose through [technical-writing](../technical-writing/SKILL.md) and [unslop](../unslop/SKILL.md) (skip `writing-for-agents`). Never thin, summarize, or relax any engineering section below `---` for readability; downstream plans and execution tickets depend on full detail. Never auto-generate a new standalone HTML page to restate the spec; if visual HTML discussion preceded this spec, link that existing HTML artifact in the top brief. The template is the structure. The User Stories section says how an observable result is written for the project's verification skill. [Review and publish the draft](#publish).

For a spec alone, stop after showing it. If the operator requests a plan, or the approach, dependencies or checks across phases still need planning, run [Multi-phase plan](../mmw-mode/playbooks/multi-phase-plan.md) with the work issue and reviewed spec. Pass the reviewed text when the spec is a draft. Tell the playbook if tickets were also requested. For tickets requested directly from the spec, give [to-tickets](../to-tickets/SKILL.md#split) the spec and work issue.

## Publish

Run `node ../mmw-mode/scripts/check-output.mjs --kind spec <spec.md>` (resolved relative to this skill directory) and fix every reported line before review. Then run [ambiguity-scan](../ambiguity-scan/SKILL.md) at the **Spec** stage with the complete draft and the discussion it came from, including any source decisions and approved prototypes. Use the report when settling the draft. If the scope came from an approved plan, reuse the agreed scope and link its plan issue when available. For a draft-only request, return the reviewed draft.

Use Update in [to-tickets](../to-tickets/SKILL.md#update) to publish the spec on the work issue returned by Open. Set its type to `mmw:spec`. Preserve the original report and its evidence. Read the work issue back to confirm the spec text and the issue labels. When the source is a Wayfinder map, link it from the spec issue and add the published spec link to the map's `Destination`. Close the map if the published spec fulfills its destination. Return the issue URL to the calling step.

<spec-template>

<!-- Layer 1: Owner Decision Brief (strictly <= 25 non-empty lines above the --- divider; omit this comment when publishing) -->
<One plain sentence stating the business goal and who benefits.>

<One-row inline symbol legend (`🟦 Step · 🟨 Check · 🟥 Failure · 🟩 Ready · ━━ Main path · ┄┄ Failure path`) followed by one compact Mermaid diagram of the end-to-end flow and failure branches.>

| In scope | Out of scope | Hard limits |
| --- | --- | --- |
| <Core delivered capabilities> | <Explicit v1 exclusions> | <Caps, thresholds, retries, SLAs> |

<Optional: link any pre-existing discussion HTML artifact here. Do not auto-generate a new HTML page to restate this spec.>
<Optional: list each unsettled product decision on its own line prefixed with `❓`.>

---

<!-- Layer 2: Agent Implementation & Verification Contract (full unthinned engineering depth; omit this comment when publishing) -->

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>
   Expected result: <One standalone observable sentence a verification script can copy unchanged.>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending.
   Expected result: Opening the accounts dashboard displays the current cleared balance for each active account owned by the signed-in customer.
</user-story-example>

If the project uses a project-local `verify-<app>` skill, its scripts drive the real app and assert what a person can observe, by copying a sentence from these stories. When a story states such a result, write that result as its own labeled `Expected result:` sentence, one a script can copy unchanged. That sentence is the expected result. This spec does not create `verify-<app>` or a `formal verification skill`, and does not edit `features/` maps, models, or formal verification harnesses. When the change affects `covered code` or guarded state, follow the [formal verification spec contract](../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract).

This list of user stories must stay exhaustive and cover every aspect of the feature without abridgment.

## Implementation Decisions

A complete, unthinned list of implementation decisions (use structured tables for API contracts, error codes, state transitions, or data schemas when they make constraints unambiguous). This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions
- When applicable, **Cost, Quota & Token Economics** limits, **Migration & Backward Compatibility** steps (including **version skew** and **mid-migration rollbacks**), and **Observability & Operational SRE Debuggability** requirements

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Alternatives Considered

Include this optional section when options were rejected. List each rejected option and the concrete technical reason it was ruled out. Never attribute a rejection to a maintainer or teammate without linking the issue, discussion, or PR where they stated it.

## Testing Decisions

A list of testing decisions that were made. Apply [principle-name-the-silent-failure](../mmw-mode/references/principles/name-the-silent-failure.md) whenever getting a workflow wrong looks indistinguishable from success. Include:

- The conditions and expected result for each behavior under test
- The named silent failure mode and distinguishing observation for money, crash recovery, installed-base contracts, or security defaults
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)
- Any `intended change to a promise` on `covered code`, per the [formal verification spec contract](../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract)

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature.

</spec-template>
