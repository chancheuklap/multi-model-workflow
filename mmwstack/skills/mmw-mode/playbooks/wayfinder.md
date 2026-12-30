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
3. **Create the map.** Use [to-tickets](../../to-tickets/SKILL.md#issue-template) to replace the work issue's previous type with `mmw:map` and clear any queue label. Use these five headings in order.

   - `## Destination` — The spec, decision or authorized change that completes the map.
   - `## Notes` — Domain, skills to consult, standing preferences, and any authorization to implement. Keep the original report and evidence here or by link.
   - `## Decisions so far` — Start empty. Add one linked summary per completed decision ticket.
   - `## Not yet specified` — In-scope questions that need to be sharpened before they can become decision tickets.
   - `## Out of scope` — Matters ruled beyond the destination, with links to any closed tickets.

4. **Create the tickets you can specify now.** If you can state a session-sized question, create a child issue using [to-tickets](../../to-tickets/SKILL.md#issue-template) even if the answer still depends on a blocker. After issues have IDs, wire their native GitHub dependencies and write cross-references with the real IDs. Every research ticket blocks a grilling ticket where the findings will be discussed. Let GitHub's sub-issue order carry the open decision tickets.
5. **Research.** Check each research ticket's availability and claim it as in [Work through the map](#work-through-the-map). Run available research tickets in parallel, save each report on its own ticket, and link each closed result from the map.
6. Stop: charting is one session's work; it hand-resolves nothing.

##### Work through the map

User invokes with a map (URL or number) or a decision ticket. Given only the ticket, follow its parent to the map. A ticket is **optional**: without one, you pick the next decision, not the user.

1. **Check availability.** Run [query-wayfinder.mjs](../scripts/query-wayfinder.mjs) with the map or named decision ticket. If the user supplies both, pass the map first and the decision ticket as `--ticket`. Read the map's Destination and Notes before claiming work. A paused or closed map stops selection. A named ticket must belong to the map and be open, unpaused, unassigned and free of open blockers. With no named ticket, use the first available decision ticket in map order. If the command is unavailable, check those same facts directly on GitHub. For a map with a task list and no native sub-issues, apply the same checks to the listed tickets in order.
2. **Claim an available ticket.** Assign it to yourself before starting. Report the reason when GitHub reads fail or the requested ticket cannot start. When no candidate is available, report any open decision tickets still waiting. When no open decision tickets remain but **Not yet specified** still has questions, ask the user how to turn them into tickets.
3. **Resolve the question.** Read the selected ticket and use its `wayfinder:<type>` label to choose the method. Default to grilling when a named decision ticket's type label is missing or ambiguous. Read related and closed tickets as needed and use the skills named in the map's Notes. If the ticket is beyond the Destination, record the reason in `## Result`, close it and put the linked summary under **Out of scope**.

   | Type | Method |
   | --- | --- |
   | `wayfinder:research` | Investigate a question that needs knowledge outside the working directory. For an open design, apply [principle-start-from-what-exists](../references/principles/start-from-what-exists.md). Give [research](../../research/SKILL.md) the question, ticket URL, known sources and prior findings. Save and read back the cited report on the original ticket for the dependent grilling ticket. |
   | `wayfinder:prototype` | Use [Prototype](prototype.md) to give the operator a concrete choice to try. Link the prototype from the ticket and record the operator's choice. |
   | `wayfinder:grilling` | Use [grilling](../../grilling/SKILL.md) to reach a decision with the operator. |
   | `wayfinder:task` | Complete an authorized prerequisite or ask the operator to perform a prerequisite that requires them. Record what happened and the resulting facts. |

4. **Save an in-scope result.** Write the answer and its evidence under `## Result` on the decision ticket. Link assets and any chapter-chunked report from the ticket. Close the issue and put a short linked summary under the map's **Decisions so far**.
5. Add newly-surfaced tickets (create-then-wire); graduate any fog the answer has made specifiable, clearing each graduated patch from **Not yet specified** so it lives only as its new ticket. If the answer reveals that another ticket sits beyond the destination, rule it out of scope rather than resolving it on the route. If the decision invalidates other parts of the map, update or close those tickets.

When closing a map or decision ticket, including one invalidated by another decision, remove any `execution-paused`, `ready-for-agent`, `ready-for-human` and `needs-triage` labels. Keep its type and repository labels.

The user may run unblocked tickets in parallel, so expect other sessions to be editing the tracker concurrently.

When no open tickets remain and **Not yet specified** is empty, deliver the destination. For a spec destination or multi-ticket scope, give the map to [to-spec](../../to-spec/SKILL.md). Include a request for execution tickets only when the destination calls for a breakdown or implementation. For a single-ticket implementation authorized in Notes, hand the agreed scope directly to [to-tickets](../../to-tickets/SKILL.md) and the execution playbook. Close the map when its requested outcome is complete.

#### Refer by name

Use [principle-self-explanatory](../references/principles/self-explanatory.md) for the names.

Every map and ticket is an issue, so it has a **name**: its title. The id and URL don't vanish; a name wraps its link, but they ride _inside_ the name, never stand in for it.

**Reply:** For a decision-only session, stop on the issue before Opening a PR. Link the map by title and the decision ticket or result the next session needs.
