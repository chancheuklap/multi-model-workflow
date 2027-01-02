# Review the map

Compare the resolution with the **destination** and the latest tracker state. Use [GitHub operations](GITHUB.md) for sub-issues and dependencies. Re-read before writing, preserve concurrent edits and change only what the resolution affects.

## Downstream tickets

Follow blocking relationships from the resolved ticket through every direct and indirect dependent. Collect the set before changing edges. Visit each ticket once, even when paths converge or pass through closed tickets. Include receiving tickets identified by explicit handoffs or references on related maps and follow their downstream dependencies too, even when the handoff itself has no blocking edge.

For each open ticket reached, check its question, premises, acceptance criteria and blockers against the resolution. Revise affected tickets and close obsolete ones with the reason and a link to the resolution. Keep every prerequisite that still applies. A handoff only blocks a decision when the decision needs its result. Leave claims with their owners and blocked decisions unresolved. Review paused work without resuming or claiming it. Clear pause and queue labels when closing an obsolete ticket.

If the answer reveals that a ticket sits beyond the destination, [rule it out of scope](SKILL.md#out-of-scope) rather than resolving it on the route.

## New questions

During discussion, handle the question just surfaced. At resolution, check for new questions and graduate any fog the answer has made specifiable, even with no downstream tickets.

For each question within scope, identify the map whose destination it serves. Check **Decisions so far** and existing tickets there first. Reuse an existing answer or ticket, updating it only if something changed. Leave [fog](SKILL.md#fog-of-war) in **Not yet specified**.

Add newly-surfaced tickets (create-then-wire): create missing child issues first, then wire blocking edges and cross-references with real ids. Verify the parent and dependencies before clearing each graduated patch from **Not yet specified** so it lives only as its new ticket.

## Read back

Check the affected maps' **Decisions so far** pointers, child issues and blocking relationships against the changes. Reuse any work already recorded during discussion or by another session. Refresh the frontier from the tracker. If a check is incomplete, report the gap and finish the review before claiming another ticket.
