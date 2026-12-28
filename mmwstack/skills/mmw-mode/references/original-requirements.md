# Read the original requirements

The PR owner and PR verifier each get originals directly through Autopilot `start` or `inspect`. For a standalone lookup, use the requirements command. Run `node "<mmw-mode-dir>/scripts/select-spec.mjs" --requirements "<ticket-url>"` with GitHub CLI. The command reads the original ticket and its native or linked parent and selects approved sections before returning text. Follow applicable cross-issue decision and proof links in the originals.

Read the whole parent when selection is missing, stale, incomplete, unclear, or cheaper to obtain in full. A short standalone ticket can use the ticket and its cited originals. A native parent and an explicit Parent link must agree. If a required source cannot be established or read, reconcile with the coordinator before treating the criteria as settled. An author summary cannot narrow acceptance. Project review reads the entire agreed scope.

On a host without the command or GitHub CLI, read the ticket and parent with native tools. Use narrower exact originals only when their currency and coverage are confirmed. Otherwise retrieve the current original in full.
