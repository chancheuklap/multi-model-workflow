# Antigravity (AGY) runtime records

`scripts/agy-delegate` launches the CLI under `~/.gemini/antigravity-cli/`. AGY App uses `~/.gemini/antigravity/` and AGY IDE uses `~/.gemini/antigravity-ide/`. Pass a CLI or adapter conversation ID to `--resume`. In AGY App reports about CLI delegates, cite `transcript_path`. When searching local AGY history, check App and CLI storage when present.

The CLI keeps independent authentication and settings. If the adapter reports an authentication error inside a logged-in AGY App session, report that the CLI needs re-authentication.
