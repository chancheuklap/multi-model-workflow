# Split a spec

Read the agreed spec or request, discussion, approved prototypes, supplied references and existing tickets in full, including comments. For multiple deliverables without a spec, ask [to-spec](../../to-spec/SKILL.md) for the spec alone. Preserve draft-only instructions.

Respect local ADRs. Trace each outcome to its verification point directly or via [research](../../research/SKILL.md). Record evidence for existing behavior on the parent or in the draft. If everything works, return the evidence. Reuse matching tickets.

Resolve engineering choices against the repository. If an authorized [prototype](../../mmw-mode/playbooks/prototype.md) changes a decision, settle it on the issue and update the [spec](../../to-spec/SKILL.md#publish) before drafting affected tickets.

## Vertical slices

- [Sequence independently verifiable outcomes](../../mmw-mode/references/principles/sequence-verifiable-units.md). Give each remaining change one ticket spanning all necessary layers, small enough for a fresh context. Prefactor first where that makes the change easier.
- [Separate shared writes](../../mmw-mode/references/principles/separate-before-serializing-shared-state.md) before choosing blockers. Give a shared prerequisite a ticket only if it delivers a usable result. Keep steps within one assignment in `Agreed work`. Assign combined verification when separate checks cannot prove the whole.
- Move all callers together for a coordinated internal [refactoring](../../mmw-mode/playbooks/refactoring.md). When no vertical slice can pass alone and both forms must coexist, **expand–contract**. Add the new form alongside the old. Migrate callers in independently passing batches by affected area, each blocked by expansion. Group steps that only pass together in one ticket with combined proof. Block removal on every migration and verify no old caller remains.

## Draft the tickets

Apply [the execution ticket standard](ticket.md). Keep shared scope on the parent and specific decisions and evidence with each draft.

For repeated reads of a long published spec, select sections only if they cover the story, shared constraints, dependencies and proof at lower total cost. Replace the example anchors below and save the preview beside the temporary draft.

```sh
node "<mmw-mode-dir>/scripts/select-spec.mjs" --prepare-parent "$parent_url" user-stories testing-decisions 2> "$preview"
```

Check the generated `## Parent` links against the complete original. Give the reviewer the original and preview path. Inspect the exact preview for any doubtful boundaries. On command failure, stale selection or uncertain coverage, use the full parent link instead. When reading a published ticket, follow [original source retrieval](../../mmw-mode/references/original-requirements.md).

Present deliverables, direct blockers and owners in delivery order. Choose sizing and dependencies yourself. Ask only unresolved product, priority or scope questions, one at a time, with outcome, options and recommendation. Update drafts after each answer. Follow [draft checks, review and approval](../SKILL.md#draft-an-execution-ticket). Return draft-only work here.

## Publish

Publish the [spec](../../to-spec/SKILL.md#publish) first if needed. Publish or reuse its direct children in dependency order. [Confirm relationships](../SKILL.md#update) and return the parent link and ticket links in delivery order. For a single agreed outcome without a spec, [update the existing issue](../SKILL.md#update) and return its URL.
