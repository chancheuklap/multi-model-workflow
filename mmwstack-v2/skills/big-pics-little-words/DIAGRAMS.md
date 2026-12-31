# Diagram selection

Semantic patterns describe **what a system does**; the 45 visual types describe **how information is arranged**. Choose a pattern first when behavior, state, enforcement, or risk is load-bearing, then use its nearest visual type as the layout grammar. If no pattern matches, choose a visual type directly.

Use one primary pattern per figure. A second pattern may supply at most one supporting primitive; if both need full treatment, split overview and detail. Labels and outcomes must remain complete in a static frame.

Read the matching section of [Semantic patterns](SEMANTIC-PATTERNS.md) for the mechanism, then read the selected type guide before drawing. Use the layout and checks in that guide. For data charts, the type supplies geometry and the chart guides supply analysis and interaction. For illustrations of physical parts, use the illustration guide unless a specific projection is required. Examples illustrate geometry. Match the page’s theme, language, accessible label sizes and legend placement. The linked upstream source files are optional examples, never runtime dependencies.

## Routing table

| The reader must understand… | Semantic pattern | Nearest visual type |
|---|---|---|
| Many arrivals competing for finite service capacity | **Fan-in queue / bottleneck** | Data flow |
| Repeated questions, inputs, controls, and outputs across stages | **Stage framework with semantic slots** | Process |
| A loose conversation becoming a durable structured record | **Unstructured input → structured artifact** | Data flow |
| Why two policy decisions differ and where they first diverge | **Paired policy-evaluation traces** | Flowchart |
| Which routes cross a trust boundary and which routes are blocked | **Secure paved road** | Architecture |
| Which controls apply at each enforcement surface | **Governance / control catalog** | Layer stack |
| How defenses reduce risk and what risk remains | **Compensating security layers** | Layer stack |
| Which sub-elements a system decomposes into, each independently citable and traced to its implementation | **Traceable block decomposition** | Tree |
| How one subject progresses through phases, waits, retries, cancellation, and terminal outcomes | **Lifecycle phase map** | State Machine |

## Visual types

| If you're showing… | Use | Reference |
|---|---|---|
| Components + connections in one snapshot; nested admin vs traffic scopes | **Architecture** | [Guide](diagrams/ARCHITECTURE.md) |
| Structural change between synchronized Before / After topologies, with a Changes ledger | **Architecture delta** | [Guide](diagrams/ARCHITECTURE-DELTA.md) |
| Legacy IT landscape by phase or department; shows the *before* state | **IT current-state** | [Guide](diagrams/IT-STATE.md) |
| Decision logic with branches | **Flowchart** | [Guide](diagrams/FLOWCHART.md) |
| Time-ordered messages between actors | **Sequence** | [Guide](diagrams/SEQUENCE.md) |
| States + transitions + guards | **State machine** | [Guide](diagrams/STATE.md) |
| Entities + fields + relationships | **ER / data model** | [Guide](diagrams/ER.md) |
| Events positioned in time | **Timeline** | [Guide](diagrams/TIMELINE.md) |
| Cross-functional process with handoffs | **Swimlane** | [Guide](diagrams/SWIMLANE.md) |
| Two-axis positioning / prioritization | **Quadrant** | [Guide](diagrams/QUADRANT.md) |
| Multiple entities scored across multiple quantitative criteria | **Radar / Spider** | [Guide](diagrams/RADAR.md) |
| One quantitative series across cyclic categories; angle=category, radius=magnitude | **Polar chart** | [Guide](diagrams/POLAR.md) |
| Reinforcing cycle; the last step feeds the first and a hub accumulates state | **Loop** | [Guide](diagrams/LOOP.md) |
| Hierarchy through containment / scope | **Nested** | [Guide](diagrams/NESTED.md) |
| Parent → children relationships, taxonomies and hierarchical mind maps | **Tree** | [Guide](diagrams/TREE.md) |
| Human/agent/team ownership, reporting, routing, escalation | **Org chart** | [Guide](diagrams/ORG-CHART.md) |
| Stacked abstraction levels | **Layer stack** | [Guide](diagrams/LAYERS.md) |
| Parts of one object pulled apart along one axis: a teardown, an unboxing, assembly order | **Exploded axonometric** | [Guide](diagrams/EXPLODED.md) |
| One floor or site seen from above at an angle: rooms with furniture, buildings by phase | **Axonometric plan** | [Guide](diagrams/AXONOMETRIC-PLAN.md) |
| Overlap between sets | **Venn** | [Guide](diagrams/VENN.md) |
| Ranked hierarchy or conversion drop-off | **Pyramid / funnel** | [Guide](diagrams/PYRAMID.md) |
| Quantitative comparison across categories | **Bar chart** | [Guide](diagrams/BAR.md) |
| A start total bridged to an end total by signed contributions (budget bridge, headcount deltas) | **Waterfall** | [Guide](diagrams/WATERFALL.md) |
| Part-of-whole where the relative sizes are the story | **Treemap** | [Guide](diagrams/TREEMAP.md) |
| Cross-tabulated data; fill encodes value per cell | **Heatmap** | [Guide](diagrams/HEATMAP.md) |
| Continuous trends over time, change between exactly two states (slopegraph), one distribution per series (ridgeline), or rank movement across several snapshots (bump) | **Line chart** | [Guide](diagrams/LINE.md) |
| Tasks and phases on a timeline | **Gantt** | [Guide](diagrams/GANTT.md) |
| Correlation or distribution of two variables; bubble (three variables), beeswarm (one variable, dot per item), and box plot (five-number summary per group) variants | **Scatter plot** | [Guide](diagrams/SCATTER.md) |
| End-to-end data stack on a container cluster | **High-Level** | [Guide](diagrams/HIGH-LEVEL.md) |
| Multi-actor sequential process with data handoffs | **Process** | [Guide](diagrams/PROCESS.md) |
| Multi-tier data storage with quality levels and access policies | **Medallion** | [Guide](diagrams/MEDALLION.md) |
| Role-scoped data flow: who does what at each pipeline step | **Data flow** | [Guide](diagrams/DATA-FLOW.md) |
| Integration topology of a data platform — sources → core → consumers | **DP integration** | [Guide](diagrams/DP-INTEGRATION.md) |
| Per-role / per-component access permissions matrix | **DP security matrix** | [Guide](diagrams/DP-SECURITY-MATRIX.md) |
| A quantity splitting and merging across stages, band width = amount | **Sankey** | [Guide](diagrams/SANKEY.md) |
| Causes of one observed effect, grouped by category (root-cause analysis) | **Fishbone** | [Guide](diagrams/FISHBONE.md) |
| Value chain against evolution — what to build, buy, and what is moving | **Wardley map** | [Guide](diagrams/WARDLEY.md) |
| Work-in-progress by state, with WIP limits and blocked items | **Kanban** | [Guide](diagrams/KANBAN.md) |
| What a person does across stages of an experience, and how it feels | **User journey** | [Guide](diagrams/JOURNEY.md) |
| What the customer does vs what the service hides, across stages, with a line of visibility | **Service blueprint** | [Guide](diagrams/SERVICE-BLUEPRINT.md) |
| Where software runs — zones, hosts, artifacts, replicas, ports | **Deployment** | [Guide](diagrams/DEPLOYMENT.md) |
| What depends on what, with fan-in and cycles a tree cannot express | **Dependency graph** | [Guide](diagrams/DEPENDENCY.md) |
| Classes with operations, inheritance, composition (other UML routes elsewhere) | **UML class** | [Guide](diagrams/UML-CLASS.md) |
| Narrative backbone sliced into releases, with the cut line | **Story map** | [Guide](diagrams/STORY-MAP.md) |
| Physical tables: SQL types, constraints, indexes, column-level FKs | **Database schema** | [Guide](diagrams/DB-SCHEMA.md) |

## Verify the diagram

Trace a representative path, change or quantity against the evidence. Check the branch that would change the conclusion. Where a diagram would crowd labels, split the overview and detail and preserve their identifiers. Check connector endpoints, crossings, label clearance and legends at the actual reading size. For quantitative views, check the scale, baseline, units and totals against the source.

Adapted from [Diagram Design](https://github.com/cathrynlavery/diagram-design/tree/0cf73c3fcc56667ad91a9a04c439ac6ccfabc9d1/skills/diagram-design) by Cathryn Lavery, [MIT license](diagrams/LICENSE.md).
