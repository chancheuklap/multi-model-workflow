# Execution ticket

Ticket titles and descriptions should use the project's domain glossary vocabulary, and respect ADRs in the area you're touching. Apply [principle-baseline-is-the-contract](../../mmw-mode/references/principles/baseline-is-the-contract.md) and [technical-writing](../../technical-writing/SKILL.md). Name the outcome in the title. Set `mmw:ticket` as the sole type. Choose `ready-for-agent` for agent work, `ready-for-human` for a human action or `needs-triage` for a pending operator decision.

## Problem

Preserve the original observation or request and supporting evidence. For a child, identify its share of the parent outcome.

## Agreed work

The end-to-end behaviour this ticket makes work, from the user's perspective, not layer-by-layer implementation. State the agreed approach and scope boundaries or the required human action. Include the applicable original story, shared constraints, dependencies and proof obligations. Link relevant user stories, decisions, and supporting research unless the parent link suffices.

Avoid specific implementation file paths or code snippets: they go stale fast. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Acceptance criteria

Use `- [ ]` items. Pair each check with one observable result. Copy the spec's expected result verbatim when available. Link approved prototypes and state when to pause for each operator decision.

For each affected surface, name the setup, check, pass condition, and evidence to save. Use the project's `verify-<app>` or [verify-this](../../verify-this/SKILL.md) when none matches. For interaction changes, name the screenshots and video for review. For performance, specify the metric, trunk baseline measured first, interleaved probe, and failure threshold.

When changing a user-facing surface in a repo with `verify-<app>/features/`, name the feature-file path. This step does not write the script. When both feature file and expected-result sentence are present, instruct the writer to add a drive script in `verify-<app>/`, record its command in the feature file's `Driving it with <harness>` section, run it, and commit both with the code; omit the script instruction when either is missing.

When touching `covered code` or guarded state, apply the following formal verification requirements. A matching project `formal verification skill` is `formal-verify-<area>` or any differently named project skill covering the affected `covered code` or guarded state.

Name every matching skill, affected `property` or `formal check`, bounds, sync requirements, and check command. Record any uncheckable bound or assumption and its risk. Bind the writer to the [Write-side contract](../../maintain-formal-verification-skill/SKILL.md#write-side-contract).

Apply [principle-name-the-silent-failure](../../mmw-mode/references/principles/name-the-silent-failure.md) whenever errors fail **silently** (money terminal states, crash recovery, installed-base contracts, security defaults), naming the observation that distinguishes success from failure.

## Relationships

Attach each child directly to its GitHub parent. Omit the parent for standalone work. When writing `## Parent`, include the parent title and link. Set GitHub's native **Blocked by** edge for each direct blocker whose result this work needs before starting. Name the prerequisite result if the link alone is unclear.
