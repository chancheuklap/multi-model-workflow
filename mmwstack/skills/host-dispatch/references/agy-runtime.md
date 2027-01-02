## AGY App and `agy` CLI runtime boundary

- `scripts/agy-delegate` launches `agy` CLI under `~/.gemini/antigravity-cli/`, separate from AGY App (`~/.gemini/antigravity/`) and AGY IDE (`~/.gemini/antigravity-ide/`).
- Pass only `agy` CLI or `scripts/agy-delegate` conversation IDs to `--resume`, never AGY App or AGY IDE IDs.
- When reporting `agy` CLI delegates inside AGY App, cite `transcript_path` instead of `conversation://<child-id>` links.
- `agy` CLI stores authentication and settings separately from AGY App. If `scripts/agy-delegate` fails with an authentication error inside a logged-in AGY App session, report that `agy` CLI needs re-authentication rather than retrying as a network error.
- When searching local AGY history (such as in `recall`), inspect both `~/.gemini/antigravity/` and `~/.gemini/antigravity-cli/` when present.
