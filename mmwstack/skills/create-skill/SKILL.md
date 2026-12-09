---
name: create-skill
description: "Create Agent Skills or answer SKILL.md structure questions."
---

# Create skill

Package Agent Skills cleanly across hosts. This skill owns directory layout, frontmatter limits, and discovery rules. Defer prose craft, progressive disclosure, context pointers, leading words, and pruning to [writing-for-agents](../writing-for-agents/SKILL.md) and its [`references/skill-mechanics.md`](../writing-for-agents/references/skill-mechanics.md).

## Gather requirements

Before creating a skill, confirm:

1. **Purpose and triggers**: what task the skill owns and when an agent should select it.
2. **Target location**: personal or project scope.
3. **Domain specifics**: constraints, commands, templates, or existing conventions the agent cannot infer from the repo.

If the user supplies exact wording to put in the skill, preserve it **verbatim** in `SKILL.md` without paraphrasing or padding.

## Directory layout

Each skill lives in a directory named after the skill, with `SKILL.md` at its root:

```text
skill-name/
├── SKILL.md              # Required: main instructions
├── references/           # Optional: branch-only reference docs (one level deep)
└── scripts/              # Optional: executable helpers (POSIX forward-slash paths)
```

Keep references one level deep from `SKILL.md` so agents load them reliably. Use forward slashes (`scripts/helper.py`) everywhere.

## Storage and cross-host discovery

| Scope | Location | Visibility |
| --- | --- | --- |
| Personal | `<personal skills directory>/skill-name/` | Available across your projects |
| Project | `<project skills directory>/skill-name/` | Shared with everyone using the repository |

Write only to a user-editable skills directory that the host discovers. Leave managed built-ins and installed plugin caches untouched.

Hosts discover and select a skill from its frontmatter `description`. Describe both what the skill does and when to trigger it, written in third person. When a skill should run only on explicit user request, state that in the description.

## Frontmatter and size limits

Every `SKILL.md` starts with YAML frontmatter:

```markdown
---
name: your-skill-name
description: "What this skill does and when to use it."
---
```

| Field | Limit | Purpose |
| --- | --- | --- |
| `name` | Max 64 chars; lowercase letters, numbers, and hyphens only; matches folder name | Unique skill identifier |
| `description` | Max 1024 chars, non-empty, third person with trigger terms | Controls automatic discovery and invocation |

Keep `SKILL.md` concise and under 500 lines. Move branch-only detail into `references/` and link it with a clear context pointer per [writing-for-agents](../writing-for-agents/SKILL.md).

## Utility scripts

Bundle scripts under `scripts/` when deterministic execution beats ad-hoc code generation. State clearly whether the agent should execute or read each script, document required packages, and return actionable error output.

## Creation and verification workflow

1. Confirm scope, triggers, and storage location.
2. Choose a specific kebab-case `name` and draft a third-person `description` with trigger terms.
3. Create the directory, `SKILL.md`, and any needed `references/` or `scripts/` files following [writing-for-agents](../writing-for-agents/SKILL.md) and [unslop](../unslop/SKILL.md).
4. Verify before finishing:
   - `name` and `description` satisfy the frontmatter limits and match the folder name.
   - `SKILL.md` is under 500 lines with one-level-deep links and POSIX paths.
   - Every linked file in `references/` or `scripts/` exists.
   - The host discovers the skill from its target directory.
