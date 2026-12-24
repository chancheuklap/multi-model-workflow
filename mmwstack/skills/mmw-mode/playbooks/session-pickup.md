### Session pickup

**You own the resume point. Read the prior trail, don't redo it.**

1. Locate the prior trail. Start with the linked execution ticket, its `Handoff`, parent spec, plan and PR. Recover the last verified SHA and evidence, scope, blockers and next action. Use a resume note or conversation link for missing context when available. For a long transcript, send only that lookup to a fresh `reader` via [host-dispatch](../../host-dispatch/SKILL.md).
2. Reconstruct live state. Read back the remote base and pushed head, local worktree and pending changes, PR head and checks, issue and blocker status, active descendants, and outstanding audits. Compare the saved verdict and evidence with the current head using [Shipping](shipping.md) when delivery is pending. Confirm the current grant and settle any mismatch in ownership or outstanding writes before dispatching or resuming a writer. A retained child receives only the delta for its assignment. Restart a required audit once after confirming the prior wake is gone.
3. Diff done vs pending. Compare what shipped against what was planned, name the resume point, do not redo completed exploration or re-run repros with recorded proof, and flag any inherited claim backed only by a prior self-report.
4. Route the remaining work to the matching playbook and pick the verdict: continue the execution, ship a finished recommendation, ratify or override a prior conclusion, or postmortem a failed run. The routed playbook must prove any flagged self-reported claims against the real artifact ([principle-prove-it-works](../references/principles/prove-it-works.md)) before shipping or ratifying. The pickup playbook ends here.

**Reply:** where the prior agent stopped, what you inherited vs redid (ideally nothing redone), the resume point, and the outcome.
