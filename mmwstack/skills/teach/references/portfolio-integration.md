# Portfolio integration

Choose the path supported by the host. Run version pinning and history checks for a saved version. Use the migration procedure only to move a previously copied entry.

## Open and update the book

- **Directory references.** Use the host’s portfolio tools to register the course’s `book/` directory once, with `index.html` as its entry point and `purpose: teach` where supported. In a repository, use a repository-relative path so the reference survives a fresh checkout. Reuse its ID and open the same versionless permalink after edits. The current view reads the working tree directly. Never maintain a portfolio copy on this route.
- **Copy-only portfolio.** Publish `book/index.html` and the complete `book/assets/` together to one entry. Refresh that entry from the workspace after edits. Treat the copy as output. Only offer a historical preview if the host can isolate the full snapshot and prevent access to live learner state.
- **No portfolio.** Serve `book/` as the root of a local static preview and open its index. Browsers can block chapter fetches from `file:` URLs.

In a Git workspace, track `book/index.html` and every dependency under `book/assets/`, including chapters, references, scripts, styles, fonts and media. Check for ignored or untracked files. For a saved version, pin the book’s path and full commit ID together. Verify a clean checkout of that commit can load the complete book before advertising the version. Leave uncommitted edits in the current view.

**Read-only history.** For a Git reference, serve the shell and every nested request from the same pinned Git tree. If a file or commit is unavailable, report it missing. Falling back to current assets can quietly change the lesson. Isolate the preview from live learner state, including browser storage, and disable saves and autosaves. Viewing or restoring content must leave responses and progress intact.

**Migrating a copied entry.** Compare the full source and archived trees before switching. Recover missing files into the workspace and resolve divergent edits without overwriting either copy. Convert the existing entry in place to a directory reference. Preserve its ID, permalink, chapter links, version links, annotations and state. Keep prior snapshots available and identify any whose original assets cannot be verified. Reopen the original link and a chapter deep link, compare the saved responses and progress before and after, and check that an older preview serves its own assets without changing live state. If a check fails, keep the original entry and its data available and report the gap.
