### Wayfinder

**You own the map and its decision tickets.**

A loose idea has arrived, too big for one agent session, and wrapped in fog: the way from here to the **destination** isn't visible yet. Wayfinding is about finding that way, not charging at the destination. This playbook charts the way as a **shared map** on the repo's issue tracker, then works its **decision tickets** (questions whose resolution is a decision, not slices of a build to execute) one at a time until the route is clear.

The destination varies per effort, and naming it is the first act of charting: it shapes every ticket. It might be a spec to hand off and iterate on, a decision to lock before planning starts, or a change made in place like a data-structure migration. The map is domain-agnostic: engineering work, course content, whatever fits the shape.

#### Plan, don't do

**Wayfinder** is **planning** by default: each ticket resolves a decision, and the map is done when the way is clear, with nothing left to decide before someone goes and does the thing. The pull to just do the work is usually the signal you've reached the edge of the map and it's time to hand off. The operator can override this in the map's **Notes** by authorizing execution, but absent that, produce decisions, not deliverables.

#### Invocation

Two modes. Either way, **never resolve more than one ticket per session**, with the exception of research tickets. Copy only the chosen branch's steps into the checklist.

##### Chart the map

User invokes with a loose idea.

1. **Name the destination.** Use [grilling](../../grilling/SKILL.md) to pin down what this map is finding its way to: the spec, decision, or change. The destination fixes the scope, so it's settled first.
2. **Map the frontier.** Grill again, **breadth-first** this time: fan out across the whole space rather than deep on any one thread, surfacing the open decisions and the first steps takeable now. Stop the interview when you can state the destination and the open questions. **If this surfaces no fog** (the way to the destination is already clear, the whole journey small enough for one session), you don't need a map. Return the planning outcome. Continue to the next step when it is already authorized.
3. **Create the map** (label `mmw:map`) per [the map format](../references/wayfinder/map-format.md#the-map-body): Destination and Notes filled in, `## Decisions so far` empty, the fog sketched into **Not yet specified**. Reuse the work issue for this exploration and retain the original report and evidence in Notes or by link.
4. **Create the tickets you can specify now** as child issues of the map, then wire blocking edges in a **second pass** (issues need ids before they can reference each other). Every `research` ticket blocks a `grilling` ticket where the findings are discussed. Write cross-references in that pass too, with real ids: a placeholder `#<n>` auto-links to an unrelated issue. Wiring sorts them into the frontier and the blocked; everything you can't yet specify stays in the fog: the **Not yet specified** section.
5. **Research.** For each `research` ticket on the decision frontier, claim it and call [research](../../research/SKILL.md) with the ticket URL, question, and known sources, applying [principle-start-from-what-exists](../references/principles/start-from-what-exists.md) when a decision compares approaches. Run them in parallel; each research ticket stores its cited report directly on that GitHub issue (body or chapter-chunked comments) and closes on completion without editing repository files. Read each completed research ticket and add its context pointer under the map's `## Decisions so far` heading as in [Work through the map](#work-through-the-map).
6. Stop: charting is one session's work; it hand-resolves nothing.

##### Work through the map

User invokes with a map (URL or number) or a decision ticket. Given only the ticket, follow its parent to the map. A ticket is **optional**: without one, you pick the next decision, not the user.

1. Load the **map**: the low-res view, not every ticket body.
2. Choose the ticket. If the user named one, use it. Otherwise take the first frontier ticket in order (see [frontier query](../references/wayfinder/map-format.md#decision-tickets-and-frontier-query)); if none remain, ask the user how to turn **Not yet specified** into tickets: the map isn't done until it's empty. If the named ticket is blocked or claimed elsewhere, stop and report its status. **Claim it**: assign it to yourself before any work.
3. Resolve it as the type its `wayfinder:<type>` label names (see [Ticket types](../references/wayfinder/map-format.md#ticket-types)). Read the label, not just the body: the body never states the type. **Zoom as needed**: fetch the full body of any related or closed ticket on demand; use whichever skills the `## Notes` block names. When the `wayfinder:<type>` label is missing or ambiguous, default to [grilling](../../grilling/SKILL.md).
4. If the ticket is beyond the destination, rule it [out of scope](../references/wayfinder/map-format.md#fog-of-war-vs-out-of-scope). Otherwise write the answer and its evidence under `Result` in the ticket body (or save the full [research](../../research/SKILL.md) report on a `wayfinder:research` ticket), **close** the issue, and **add a context pointer** under the map's `## Decisions so far` heading.
5. Add newly-surfaced tickets (create-then-wire); graduate any fog the answer has made specifiable, clearing each graduated patch from **Not yet specified** so it lives only as its new ticket. If the answer reveals that another ticket sits beyond the destination, rule it out of scope rather than resolving it on the route. If the decision invalidates other parts of the map, update or close those tickets.

The user may run unblocked tickets in parallel, so expect other sessions to be editing the tracker concurrently.

When no open tickets remain and **Not yet specified** is empty, deliver the destination. For any multi-ticket scope or spec destination, synthesize the map into a spec via [to-spec](../../to-spec/SKILL.md) first, then split into execution tickets via [to-tickets](../../to-tickets/SKILL.md#split). For a single-ticket implementation authorized in Notes, hand the agreed scope directly to [to-tickets](../../to-tickets/SKILL.md) and the execution playbook. Close the map when its requested outcome is complete.

#### Refer by name

Use [principle-self-explanatory](../references/principles/self-explanatory.md) for the names.

Every map and ticket is an issue, so it has a **name**: its title. The id and URL don't vanish; a name wraps its link, but they ride _inside_ the name, never stand in for it.

**Reply:** For a decision-only session, stop on the issue before Opening a PR. Link the map by title and the decision ticket or result the next session needs.
