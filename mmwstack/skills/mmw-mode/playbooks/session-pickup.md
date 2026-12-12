### Session pickup

**You own the resume point. Read the prior trail, don't redo it.**

1. Locate the prior trail. Use the specified conversation's record in the active workspace, the remote run link, or a pushed branch. Read the metadata overview and last messages first, then scan back for the decision points. For a long transcript, dispatch a subagent via [host-dispatch](../../host-dispatch/SKILL.md) with the `reader` role to parse it. Keep the reduced timeline in the main thread ([principle-guard-the-context-window](../references/principles/guard-the-context-window.md)).
2. Reconstruct live operational state. Check current mutable state (branch tip, worktree, `git log`, `git diff` against the base, PR and issue status per `playbooks/pause-safely.md`), open todos, and recorded decisions. Treat prior decisions and evidence-backed work as authoritative input; resist the bias to re-derive them.
3. Diff done vs pending. Compare what shipped against what was planned, name the resume point, do not redo completed exploration or re-run repros with recorded proof, and flag any inherited claim backed only by a prior self-report.
4. Route the remaining work to the matching playbook and pick the verdict: continue the execution, ship a finished recommendation, ratify or override a prior conclusion, or postmortem a failed run. The routed playbook must prove any flagged self-reported claims against the real artifact ([principle-prove-it-works](../references/principles/prove-it-works.md)) before shipping or ratifying. The pickup playbook ends here.

**Reply:** where the prior agent stopped, what you inherited vs redid (ideally nothing redone), the resume point, and the outcome.
