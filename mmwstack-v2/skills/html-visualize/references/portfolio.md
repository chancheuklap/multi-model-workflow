# HTML Portfolio

Call the Skill tool with "sync-html-artifact" when available for local Portfolio operations. Keep the page independent of the host. If the toolbox is unavailable, deliver the file and report any requested archive operation as pending.

## Before drafting

Resolve a handoff to its entry ID and version. Read the actual page, supplied annotations and any companion assets. For a registered teaching book, follow the toolbox's course references for the working book, answers and publication. For cross-links, verify the target in the catalog and use a static `href="/#<id>"`.

## Before delivery

- Work outside the archive. Use the requested destination or the host's output directory. For standalone pages keep CSS, scripts and media inline. Source citations can link out.
- Use the templates' theme variables. The host sets `data-theme="light"` or `data-theme="dark"` on the root. Follow the system preference when the host supplies neither. Test both overrides against the opposite preference. Check labels, contrast and interaction on portrait desktop, wide desktop and a narrow screen.
- Keep filters and selections local. When the request requires saved answers, use the Portfolio state bridge described by the toolbox. Preview in the sandboxed frame when available. Report missing checks and any dependency on the host.

## Handoff

Link the local page. Ask once before its first archive unless the user already decided. Use the toolbox’s `save` for a new approved page. Choose the registered repository and purpose from its taxonomy (`big-pics` for standalone visual explanations). Use `update` for revisions under the same entry ID without asking again, preserving assets and history. Return the versionless permalink and the version reported by the toolbox.
