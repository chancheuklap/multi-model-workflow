# Owner fallback

Reconcile an unknown owner or checkout before starting or resuming.

For an owner brief without a command, run `node "<mmw-mode-dir>/scripts/autopilot.mjs" start <ticket-url> --assignment <native-task>` in the assigned environment (`--environment cloud` on Cloud). For pickup use the same assignment and `--pickup`. Supply `--workspace` if the assignment used an explicit path.

If the command is unavailable, use the assigned isolated checkout and the same original requirements method. Fresh starts require the confirmed tip. Pickup preserves dirty or committed work.
