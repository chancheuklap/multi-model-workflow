# ADR 0013: Unify Ephemeral Draft and Scratch Paths Under `/tmp/mmw/<kind>/`

- **Status:** Accepted
- **Date:** 2026-12-18
- **Issue:** [multi-model-workflow#1902](https://github.com/chancheuklap/multi-model-workflow/issues/1902)

## Context

Ephemeral local drafts whose durable copy lives elsewhere (GitHub `mmw:spec`, `mmw:plan`, `mmw:ticket`, and research issues, or the Home Repo HTML Portfolio) and run-local scratch outputs previously drifted across five incompatible conventions:

1. **`docs/` in the `coordinator's shared artifact store` (`multi-phase-plan`):** A host-neutral rename of Cursor `pstack`'s `agent store` from before GitHub `mmw:plan` issues existed. No downstream workflow reads a local `docs/` plan file after Step 7 publishes the `mmw:plan` sub-issue, and no host adapter mapped the phrase to a fixed directory.
2. **`${TMPDIR:-/tmp}` (`big-pics-little-words`):** On macOS, `$TMPDIR` resolves to `/var/folders/.../T/` in shell commands, whereas non-shell file tools (`write_file`, `read_file`) do not expand environment variables and fall back to `/tmp`, splitting the same slug across two directories.
3. **Repository-local `.scratch/<topic>/` (`research`):** Never purged by the OS, accumulated over 1 GB across registered repositories, and violated Home Repo Gate's prohibition against read-only and verifier delegates writing inside registered repositories.
4. **Unspecified paths (`to-spec`, `to-tickets`):** Caused Antigravity sessions to write ephemeral drafts into permanent conversation scratch storage (`~/.gemini/antigravity/brain/<id>/scratch/`), accumulating over 1.5 GB of uncleaned files.
5. **Flat `/tmp/` names (`pause-safely`, `verify-this`, `arena`):** Cluttered `/tmp/` without a shared namespace.

## Decision

1. **Use one literal OS temporary root `/tmp/mmw/<kind>/`** across all `mmwstack` skills and playbooks (preserving explicit operator-named paths when supplied):
   - `/tmp/mmw/spec/<repo>-<slug>.md` (`to-spec`)
   - `/tmp/mmw/plan/<repo>-<slug>.md` (`multi-phase-plan` and template)
   - `/tmp/mmw/tickets/<repo>-<slug>.md` or `/tmp/mmw/tickets/<repo>-<slug>/` (`to-tickets`)
   - `/tmp/mmw/research/<repo>-<slug>/` (`research`)
   - `/tmp/mmw/html/<slug>.html` (`big-pics-little-words`, paired with Home Repo `sync-html-artifact`)
   - `/tmp/mmw/resume/<slug>.md` (`pause-safely`)
   - `/tmp/mmw/verify/<claim-slug>/` (`verify-this` and its CLI/UI references)
   - `/tmp/mmw/arena/<slug>/candidate-<n>/` (`arena`)
2. **Retire `Shared artifact store`** from `mmwstack/docs/glossary/unattended-runs/GLOSSARY.md` and retire `.scratch/<topic>/` from `research/SKILL.md`.
3. **Guard the contract in `host-dispatch.test.ts`** so retired path phrases do not regress into `mmwstack/skills/` or `mmwstack/docs/`.

## Consequences

- Shell commands, non-shell file tools, GUI hosts, SSH sessions, and read-only or verifier delegates resolve the exact same literal path outside every registered repository.
- Ephemeral drafts inherit OS temporary-directory lifecycle cleanup rather than accumulating permanently inside repositories or host conversation stores.
- Credentials and raw customer data remain prohibited in temporary drafts as well as published issues and archived HTML artifacts.
