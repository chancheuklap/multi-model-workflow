### Prototype

**You own the engineering design decision, not the code. The prototype is a throwaway code instrument (branch/scratch dir); the real build follows Feature.** For standalone offline review visuals, architecture diagrams, comparison pages, or low-fidelity review pages without a code branch, use [big-pics-little-words](../../big-pics-little-words/SKILL.md) instead.

Favor speed over polish. Build only enough to test the idea ([principle-subtract-before-you-add](../references/principles/subtract-before-you-add.md)). The rigor is in picking the right design cheaply. When comparison helps settle an open choice, propose variations the user didn't ask for, throw an approach away and try another.

1. Scope the decision the prototype exists to make: which layout, which interaction, which density, or for an empirical fork which behavior, timing, or approach. Identify the question from the user's prompt and the surrounding code, optimizing user-facing product and UX tradeoffs. Ask if it is still unclear and the user is around. No decision means no prototype. Return to the caller, or route a standalone implementation request to Feature.
2. Gather references when the design space is open, checking existing local patterns and prior art via [principle-start-from-what-exists](../references/principles/start-from-what-exists.md). For an open visual direction, summarize a moodboard of themes, palettes, and layouts and let the user pick directions before building. For an open behavior, algorithm, or timing question, use existing implementations and their failure modes to choose what to test. Skip settled choices.
3. For a standalone sketch, build throwaway in an isolated scratch dir, separate from production source. For a visual decision, vanilla HTML/CSS/JS or the lightest stack that renders the idea, CDN deps, a dev server with hot reload. For a behavioral or timing decision, the smallest script that exercises the question. No production framework, no tests, and no abstractions beyond the pure logic module a [logic demo](../references/prototype/logic.md) isolates.
   - To let someone try business rules or state transitions, read [logic demo](../references/prototype/logic.md).
   - To judge the UI against the surrounding app, read [UI prototype](../references/prototype/ui.md) and build it in an isolated worktree.

   Follow the [shared rules](#logic-and-ui-prototypes) for a logic demo or in-app UI. If the choice between a logic demo and in-app UI is genuinely ambiguous and the user isn't reachable, default to whichever branch better matches the surrounding code (a backend module → logic; a page or component → UI) and state the assumption at the top of the prototype.

4. When comparing alternatives for an open design decision, build 2-3 competing variants behind one switcher (buttons or a keypress), each variant labeled, so they can be tried side by side cheaply.
   Competing UI layouts must be **structurally different**: different layout, different information hierarchy, different primary affordance, not just different colours.
5. Verify on the matching surface. For a visual decision or logic demo, use the project's `verify-<app>` for the prototype surface ([verify-this](../../verify-this/SKILL.md#local-surfaces) if none matches) to drive the interaction. For visual variants, screenshot each one. For a logic demo, try a free-play action and a guided walkthrough. Observe the state after each action. For a behavioral or timing decision, observe the thing you are deciding by logging the timing, printing the output, or watching the render. The observation is the test here, not an assertion.
6. When comparing alternatives, present them with their tradeoffs and a recommendation. The output is the decision plus the throwaway artifact, not shippable code. For an empirical question, report what you observed. When the decision belongs to the operator, show the evidence and give them the prototype to try. Their answer settles the question.
   When another step called Prototype, return the decision, evidence and artifact to it and resume that step. For a standalone prototype, deliver them to the operator and record the question and its answer on the work issue. If the standalone request also authorizes implementation, link the approved prototype from the execution ticket and hand the chosen direction to **Feature** (or [architect](../../architect/SKILL.md) for the shape). Close any retained prototype worker via [host-dispatch](../../host-dispatch/SKILL.md) once its diff or iteration is accepted, discarded, or replaced.

#### Logic and UI prototypes

- **Throwaway and clearly marked.** Name it as a prototype and locate in-app prototype code next to the module or page it tests.
- **No persistence by default.** State lives in memory; if the question explicitly tests a database, use a scratch DB or local file clearly marked throwaway.
- **Surface state and capture on a throwaway branch.** Show the relevant state after every action or variant switch, then commit the runnable demo or variant set to a throwaway branch out of main and link it from the work issue.

**Reply:** the answer or the question still open, the evidence (screenshots for a visual decision, the observed state, output or timing for a behavioral one), and a path or URL the recipient can open. Say plainly that the prototype is throwaway.
