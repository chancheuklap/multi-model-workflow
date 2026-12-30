# Wayfinder map format, frontier query, and ticket types

Read this reference when charting a new map or resolving a decision ticket under [Wayfinder](../../playbooks/wayfinder.md). Use [to-tickets](../../../to-tickets/SKILL.md) for issue creation and updates.

## The map

The map is a single GitHub issue labelled `mmw:map`. It is an **index**, not a store: each decision lives in one child ticket, and the map only gists and links it. Open tickets are not listed in the map body; find them by query.

### The map body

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

### Decision tickets and frontier query

Each ticket is a child issue of the map with one `wayfinder:<type>` label (`research`, `prototype`, `grilling`, or `task`) and no queue label. Start its body with one session-sized question:

```markdown
## Question

<the decision or investigation this ticket resolves>
```

- **Claiming:** assign the ticket to yourself before starting work so concurrent sessions skip it.
- **Blocking:** use GitHub's native dependency edges so the frontier renders visually. The **frontier** contains open, unpaused decision tickets with no assignee or open blocker.
- **Frontier query:** take the first matching decision ticket in map order:
  `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0 and any(.labels[]; .name | test("^wayfinder:(research|prototype|grilling|task)$")) and all(.labels[]; .name != "execution-paused")) | "#\(.number) \(.title)"'`
  (Without sub-issues, apply the same filters to the map's task list.)
- Link created assets from the issue rather than pasting them inline.

## Ticket types

Every ticket is either **HITL** (human in the loop: the agent never answers on the human's behalf) or **AFK** (agent-driven):

- **Research (AFK):** Use this type when knowledge outside the current working directory is required. For new and resumed tickets about open designs, apply [principle-start-from-what-exists](../principles/start-from-what-exists.md). Give [research](../../../research/SKILL.md) the question, ticket URL, known sources, and prior findings. Save the cited report directly on the research ticket (body or chapter-chunked comments) and close it on completion. It always blocks a grilling ticket where the findings are discussed.
- **Prototype (HITL):** Run [Prototype](../../playbooks/prototype.md) and link the prototype asset when "how should it look or behave" is the key question.
- **Grilling (HITL):** Default type; run [grilling](../../../grilling/SKILL.md).
- **Task (HITL or AFK):** Manual prerequisite work required before a decision can be made (provisioning access, inspecting external API shape); record what was done and resulting facts in `Result`.

## Fog of war vs out of scope

- **Fog or ticket?** The test is whether you can state the question precisely now, not whether you can answer it now. Ticket sharp questions (even if blocked); keep coarser in-scope unknowns in **Not yet specified** until resolved tickets sharpen them.
- **Out of scope:** Determined by the destination, not sharpness. When an existing ticket sits beyond the destination, record the reason in `Result`, close it, and log the gist + link under **Out of scope** (never under **Decisions so far**).
