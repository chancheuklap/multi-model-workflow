---
name: setup-mmwstack
description: "Detect models and configure the mmwstack model rule. Use for /setup-mmwstack."
---

# Setup mmwstack

## Steps

### 1. Detect available models

Identify the current host (ask once if unclear) and list the models, reasoning levels, and speeds available to subagents, preferring the user's list if more complete. Offer `inherit-parent` when subagents cannot select models; ask the user when selection is possible but unlisted. Save only confirmed choices. On Factory Droid, list each tier's (`light`, `medium`, `heavy`) effective model and reasoning. On Antigravity (AGY), run `agy models` for exact `## agy` IDs (each encodes reasoning), or list `invoke_subagent` tiers (`inherit`, `pro`, `flash`, `flash_lite`) if `agy` is unavailable.

### 2. Load current state

Read the current host section's budget, `# fallback:` rules, and role assignments in `~/.agents/mmwstack-models.md` (or the supplied rule file). Offer older unsectioned assignments for confirmation against this host's inventory, start from the step 5 roles on first setup, migrate `# budget: unlimited` to `large (xhigh)`, `how explorer` to `reader`, and `swarm workers` to `verifier`, and use the entry names in step 5 for Codex and AGY. Migrate a legacy delivery `coder` entry to `PR owner` before setting the scoped `coder` entry. For these two hosts, drop any other role not listed in step 5 after migration. Keep other hosts' existing entries.

### 3. Budget, map, and confirm

For Droid, confirm tiers instead of a budget or per-role reasoning. When copying another host, translate each source model once via current tier bindings, flag ambiguous matches, save only tier names in `## droid` preserving order and repetitions, leave Droid settings and the source host section unchanged, and skip the template below. Preserve the entries in [Droid dispatch](../host-dispatch/references/droid.md), including separate scoped coding entries.

**(a) Ask for a budget.** Prefer a structured choice when available. Offer these three options with these exact labels, and name the current budget when the rule records one.

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Ask the user to choose models from step 1 for unassigned roles; on reruns, keep existing models, panel lists, aliases, speeds, and explicit per-role reasoning levels. Apply the budget (`large` requests `xhigh`, `medium` requests `high`, and `small` requests `medium`, including panel entries) only to budget-governed roles, picking each model's highest supported reasoning level at or below target (flag if none fits; leave inherited settings unchanged).

**(c) Show the roles and confirm.** Show every role, `# fallback:` rule, unavailable target needing a choice, and dropped line from step 2. Ask to accept or edit, offering detected models plus `inherit-parent` and `auto`. Require exactly two ordered entries for `arena runners` (repeats allowed), and confirm a pair before saving a list of any other size. `arena judge` holds one fixed model for fresh read-only judging (including inherited). For a model race, each arm names its model from this configuration.

### 4. Validate

Confirm every selected tier (Droid) or concrete model, fallback target, and setting is available, and that `inherit-parent` or `auto` is supported; ask again for any unavailable choice.

### 5. Write the rule

Update only the current host section in `~/.agents/mmwstack-models.md` (or the supplied file), preserving other sections, unsectioned host choices, and existing `# fallback:` lines unless asked to change them. Write budget, `# fallback: <pattern> -> <target>[, <target>...]` lines, and one line per role. For Claude Code and Cursor, replace the two coding entries below with the original model entries in [Existing model entries](../host-dispatch/references/droid.md#existing-model-entries).

```
## <host>
# Use inherit-parent or auto for an explicitly inherited model.
# budget: <chosen budget> (<target effort>)
PR owner: <model and settings>
coder: <model and settings>
judgment and prose: <model and settings>
advisor: <model and settings>
reader: <model and settings>
code review: <model and settings>
arena runners: <first seat>, <second seat>
arena judge: <fixed judge model and settings>
verifier: <model and settings>
```

On Factory Droid, sync `.factory/droids/` before starting the next session. Bind `advisor` and `comment-sicko` to the `advisor` and `judgment and prose` rule tiers. Re-sync whenever tier bindings or a model rule (including a supplied rule file) change a specialist tier.

On Codex App, check generated registrations against the approved sources before dispatch per [Codex dispatch](../host-dispatch/references/native.md#codex-app).

On Antigravity (AGY), install `skills/` and hooks (`.agents/skills.json`, `.agents/hooks.json`). `scripts/agy-delegate --role <role>` with the flags in [AGY dispatch](../host-dispatch/references/agy.md) runs on the default agent, reads `## agy` and `# fallback:`, injects `agents/` prompts, and enforces tool boundaries via `PreToolUse` hooks. Keep `mmwstack/agents/*.md` intact as the canonical role-prompt source across all hosts.

### 6. Confirm

Tell the user where you saved the rule and that it applies to new sessions. Name the host and each role you left unfilled.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a project-local `verify-<app>` for the target surface, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with /create-verification-skill." On yes, invoke [create-verification-skill](../create-verification-skill/SKILL.md) (resolves wherever mmwstack is installed: workspace, user, or plugin). On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with /create-formal-verification-skill." On yes, invoke [create-formal-verification-skill](../create-formal-verification-skill/SKILL.md) (resolves wherever mmwstack is installed: workspace, user, or plugin). On no, move on without pushing.
