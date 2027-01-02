### Wayfinder

**You own the map and its decision tickets.**

A loose idea has arrived, too big for one agent session, and wrapped in fog: the way from here to the **destination** isn't visible yet. Wayfinding is about finding that way, not charging at the destination. This playbook charts the way as a **shared map** on the repo's issue tracker, then works its **decision tickets** (questions whose resolution is a decision, not slices of a build to execute) one at a time until the route is clear.

The destination varies per effort, and naming it is the first act of charting: it shapes every ticket. It might be a spec to hand off and iterate on, a decision to settle before implementation, or a change made in place like a data-structure migration. The map is domain-agnostic: engineering work, course content, whatever fits the shape.

#### Resolve the decisions

Each decision ticket answers one question. When the only remaining step is implementation, hand off the agreed decisions. Execute changes only when the operator authorizes them in the map's **Notes**.

#### Invocation

Two modes. Either way, **never resolve more than one ticket per session**, with the exception of research tickets. Copy only the chosen branch's steps into the checklist.

##### Chart the map

User invokes with a loose idea.

1. **Name the destination.** Use [grilling](../../grilling/SKILL.md) to pin down what this map is finding its way to: the spec, decision, or change. The destination fixes the scope, so it's settled first.
2. **Map the frontier.** Grill again, **breadth-first** this time: fan out across the whole space rather than deep on any one thread, surfacing the open decisions and the first steps takeable now. Stop the interview when you can state the destination and the open questions. **If this surfaces no fog** (the way to the destination is already clear, the whole journey small enough for one session), you don't need a map. Return the agreed decisions. Continue to the next step when it is already authorized.
3. **Create the map** per [the map format](#the-map-body): Destination and Notes filled in, `## Decisions so far` empty, the fog sketched into **Not yet specified**. On the work issue, replace the previous type with `mmw:map` and clear any queue label. Keep the report and evidence in Notes or by link.
4. **Create the tickets you can specify now** as child issues of the map, then wire blocking edges in a **second pass** (issues need ids before they can reference each other). Every `research` ticket blocks a `grilling` ticket where the findings are discussed. Write cross-references in that pass too, with real ids: a placeholder `#<n>` auto-links to an unrelated issue. Wiring sorts them into the frontier and the blocked; everything you can't yet specify stays in the fog: the **Not yet specified** section.
5. **Research.** For each `research` ticket on the decision frontier, claim it and follow the [Research ticket instructions](#ticket-types). Run them in parallel; each research ticket stores its cited report directly on that GitHub issue (body or chapter-chunked comments) and closes on completion without editing repository files. Read each completed research ticket and add its context pointer under the map's `## Decisions so far` heading as in [Work through the map](#work-through-the-map).
6. Stop: charting is one session's work; it hand-resolves nothing.

##### Work through the map

User invokes with a map (URL or number) or a decision ticket. Given only the ticket, follow its parent to the map. A ticket is **optional**: without one, you pick the next decision, not the user.

1. Load the **map** overview. Stop if the map is closed or carries `execution-paused`.
2. Choose the ticket. If the user named one, check it against its map with the [frontier query](#decision-tickets-and-frontier-query) and use it only if available. Otherwise take the first frontier ticket in order (see [frontier query](#decision-tickets-and-frontier-query)). Report failed reads or waiting tickets separately. If no open tickets remain and **Not yet specified** is not empty, ask the user how to turn **Not yet specified** into tickets: the map isn't done until it's empty. If the ticket carries `execution-paused`, is blocked or is claimed elsewhere, stop and report its status. **Claim it**: assign it to yourself before any work.
3. Resolve it as the type its `wayfinder:<type>` label names (see [Ticket types](#ticket-types)). Read the label, not just the body: the body never states the type. **Zoom as needed**: fetch the full body of any related or closed ticket on demand; use whichever skills the `## Notes` block names. When the `wayfinder:<type>` label is missing or ambiguous, default to [grilling](../../grilling/SKILL.md).
4. If the ticket is beyond the destination, rule it [out of scope](#fog-of-war-vs-out-of-scope). Otherwise write the answer and its evidence under `Result` in the ticket body (or save the full [research](../../research/SKILL.md) report on a `wayfinder:research` ticket), **close** the issue, and **add a context pointer** under the map's `## Decisions so far` heading.
5. Add newly-surfaced tickets (create-then-wire); graduate any fog the answer has made specifiable, clearing each graduated patch from **Not yet specified** so it lives only as its new ticket. If the answer reveals that another ticket sits beyond the destination, rule it out of scope rather than resolving it on the route. If the decision invalidates other parts of the map, update or close those tickets.

When closing a map or decision ticket, including one invalidated by another decision, remove any `execution-paused`, `ready-for-agent`, `ready-for-human` and `needs-triage` labels. Keep its type and repository labels.

The user may run unblocked tickets in parallel, so expect other sessions to be editing the tracker concurrently.

When no open tickets remain and **Not yet specified** is empty, deliver the destination. For a spec destination or multi-ticket scope, give the map to [to-spec](../../to-spec/SKILL.md). Include a request for execution tickets only when the destination calls for a breakdown or implementation. For a single-ticket implementation authorized in Notes, hand the agreed scope directly to [to-tickets](../../to-tickets/SKILL.md) and the execution playbook. Close the map when its requested outcome is complete.

#### Wayfinder map format, frontier query, and ticket types

Use [to-tickets](../../to-tickets/SKILL.md) for issue creation and updates.

##### The map

The map is a single GitHub issue labelled `mmw:map`. It is an **index**, not a store: each decision lives in one child ticket, and the map only gists and links it. Open tickets are not listed in the map body; find them by query.

###### The map body

```markdown
## Destination

<what reaching the end of this map looks like: the spec, decision, or change this effort is finding its way to. Every session orients to it before choosing a ticket.>

## Notes

<domain; skills every session should consult; standing preferences for this effort>

## Decisions so far

<!-- one entry per closed ticket: enough to judge relevance, then follow the link for detail -->

- [<closed ticket title>](link): <gist of the answer>

## Not yet specified

<!-- in-scope fog not sharp enough to ticket yet; graduates as the frontier advances -->

## Out of scope

<!-- work ruled beyond the destination; closed, never graduates -->
```

###### Decision tickets and frontier query

Each ticket is a child issue of the map with one `wayfinder:<type>` label (`research`, `prototype`, `grilling`, or `task`) and no queue label. Start its body with one session-sized question:

```markdown
## Question

<the decision or investigation this ticket resolves>
```

- **Claiming:** assign the ticket to yourself before starting work so concurrent sessions skip it.
- **Blocking:** use GitHub's native dependency edges so the frontier renders visually. The **frontier** contains open, unpaused decision tickets with no assignee or open blocker.
- **Frontier query:** take the first matching decision ticket in map order:
  Run `node "<mmw-mode-dir>/scripts/query-wayfinder.mjs" <map-or-ticket>`. If the user supplies both, pass the map first and the decision ticket as `--ticket`. If the command is unavailable, check the same facts directly on GitHub.
  (Without sub-issues, apply the same filters to the map's task list.)
- Link created assets from the issue rather than pasting them inline.

##### Ticket types

Every ticket is either **HITL** (human in the loop: the agent never answers on the human's behalf) or **AFK** (agent-driven):

- **Research (AFK):** Use this type when knowledge outside the current working directory is required. For new and resumed tickets about open designs, apply [principle-start-from-what-exists](../references/principles/start-from-what-exists.md). Give [research](../../research/SKILL.md) the question, ticket URL, known sources, and prior findings. Save the cited report directly on the research ticket (body or chapter-chunked comments) and close it on completion. It always blocks a grilling ticket where the findings are discussed.
- **Prototype (HITL):** Run [Prototype](prototype.md) and link the prototype asset when "how should it look or behave" is the key question.
- **Grilling (HITL):** Default type; run [grilling](../../grilling/SKILL.md).
- **Task (HITL or AFK):** Manual prerequisite work required before a decision can be made (provisioning access, inspecting external API shape); record what was done and resulting facts in `Result`.

##### Fog of war vs out of scope

- **Fog or ticket?** The test is whether you can state the question precisely now, not whether you can answer it now. Ticket sharp questions (even if blocked); keep coarser in-scope unknowns in **Not yet specified** until resolved tickets sharpen them.
- **Out of scope:** Determined by the destination, not sharpness. When an existing ticket sits beyond the destination, record the reason in `Result`, close it, and log the gist + link under **Out of scope** (never under **Decisions so far**).

#### Refer by name

Use [principle-self-explanatory](../references/principles/self-explanatory.md) for the names.

Every map and ticket is an issue, so it has a **name**: its title. The id and URL don't vanish; a name wraps its link, but they ride _inside_ the name, never stand in for it.

**Reply:** For a decision-only session, stop on the issue before Opening a PR. Link the map by title and the decision ticket or result the next session needs.
