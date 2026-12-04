# Design and presentation

These terms distinguish what a design settles, what a running product shows, and what the operator sees in a catch-up.

## Language

### HTML artifacts

**HTML artifact**:
A self-contained HTML file that a person can open to read or use. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md) owns standalone HTML artifacts, visual grammar, layout, theming, browser verification, and delivery.
_Avoid_: HTML deliverable as a substitute for HTML artifact.

**HTML artifact form**:
The way a reader uses an **HTML artifact**. A document supports reading, a presentation paces one idea per screen, and an interface exposes actions and their results. A diagram shows relationships, while a data visualization shows a quantitative comparison. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#visual-grammar-and-legends)

**HTML diagram**:
An **HTML artifact** whose layout answers a question about a relationship using a canonical diagram grammar and an authoritative legend. **Everything at Hand** places labels and evidence beside the marks they explain. Views being compared use the same scale and sit side by side when they fit. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#visual-grammar-and-legends) · [principle-everything-at-hand](../../../skills/mmw-mode/references/principles/everything-at-hand.md)

**HTML plan**:
An HTML presentation of a plan. Its source supplies the scope, commitments, order and dependencies. An HTML plan can present a multi-phase plan that already describes the proposed work and its checks. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes) · [Multi-phase plan playbook](../../../skills/mmw-mode/playbooks/multi-phase-plan.md)

**Review page**:
An **HTML artifact** the operator reviews repeatedly, such as a plan, audit, or architecture review. It keeps its skeleton from one page to the next: the order of regions, the marks, the legend placement and the meaning of each color. Palette and typography can still follow the project or the subject. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#page-layout-and-craft)

**Source fidelity**:
How closely an **HTML artifact** preserves the source's wording, facts, and structure. The presentation preserves the wording and decisions the operator approved. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes)

### Visual and interaction design

**Review question**:
The decision a reviewer can make by inspecting or operating a design. A question about where an action belongs calls for a different artifact from a question about what happens after the action fails. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#visual-grammar-and-legends)

**Wireframe**:
A low-fidelity **HTML artifact** for deciding what belongs on a screen, how a person moves through a task, and how the layout changes with screen size. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes)

**Layout direction**:
One arrangement of the same content and task. Competing wireframe directions differ in decisions such as navigation, grouping or where the primary action sits. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes)

**Fidelity mode**:
The choice in an HTML product model between showing structure in a **wireframe**, appearance in a **mockup**, and behavior in an **interactive prototype**. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes)

**Mockup**:
A polished, mostly static **HTML artifact** for judging appearance, such as layout, type and color. Controls can show how the interface will look before those controls perform any action. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes)
_Avoid_: `html-mockup` as a skill name.

**Interactive prototype**:
An **HTML artifact** with a working flow for a bounded scenario. A reviewer can enter data, trigger a state change or try recovery across reachable states. [big-pics-little-words](../../../skills/big-pics-little-words/SKILL.md#source-fidelity-and-ui-modes)
_Avoid_: prototype alone when both an HTML fidelity mode and a throwaway experiment are under discussion.

### Design decisions and evidence

**Throwaway prototype**:
An experiment built to answer one design or behavior question. A timing script, a **logic prototype** and a set of UI variants can each answer a different question. The implementation carries forward the decision the experiment supports. [Prototype playbook](../../../skills/mmw-mode/playbooks/prototype.md)

**Logic prototype**:
A single shareable HTML file for trying business rules or state transitions. Free-play actions and resettable walkthroughs show the relevant state after each action. [Logic prototype](../../../skills/mmw-mode/references/prototype/logic.md)

**UI prototype**:
A comparison of structurally different interfaces on one route. The operator can switch variants, revisit one by URL and choose elements from several. If the decision depends on the real app, the prototype uses its surrounding page in an isolated checkout. [UI prototype](../../../skills/mmw-mode/references/prototype/ui.md)

**Prototype variant**:
One of the alternatives built for the same decision. For a visual comparison, each variant has a name and shares a switcher so a reviewer can try the alternatives and compare the tradeoffs. [Prototype playbook](../../../skills/mmw-mode/playbooks/prototype.md)

**Prototype evidence**:
What a prototype run shows about its question, such as a screenshot of each layout or a measured response time. For a logic or **UI prototype**, the runnable demo or full comparison is the primary source. A Wayfinder prototype ticket links the evidence alongside the operator's choice. A multi-phase plan records which question each observation answered and which questions remain open. [Prototype playbook](../../../skills/mmw-mode/playbooks/prototype.md) · [Multi-phase plan playbook](../../../skills/mmw-mode/playbooks/multi-phase-plan.md)

**Approved prototype**:
A prototype the operator accepts as the reference for a particular decision. The operator can use a timing run to set a target. When the operator approves a recovery interaction, the ticket links the prototype and the implemented interaction must match. [principle-baseline-is-the-contract](../../../skills/mmw-mode/references/principles/baseline-is-the-contract.md) · [to-tickets](../../../skills/to-tickets/SKILL.md#acceptance-criteria)

**Screenshot baseline**:
The reference screenshots frozen before the change. The baseline covers the current component across its states and includes the target when two implementations must match. [Visual parity playbook](../../../skills/mmw-mode/playbooks/visual-parity.md)
_Avoid_: baseline alone when an approved decision or a starting measurement could also be meant.

**Visual parity**:
Pixel-exact agreement between an implementation and its **screenshot baseline** for the same component states. An image diff must show zero differing pixels. [Visual parity playbook](../../../skills/mmw-mode/playbooks/visual-parity.md)

### Catch-ups

**Catch-up**:
A report of what changed in this chat since the operator's last message before the request. Subagent reports and notifications supply evidence within that window. The catch-up also includes older **action items** that still need the operator. [ketchup](../../../skills/ketchup/SKILL.md) · [ketchup-video](../../../skills/ketchup-video/SKILL.md)

**Action item**:
A decision or step only the operator can take. One recommendation can cover several items, such as approval to merge a set of PRs. Each item has its own outcome, evidence and risk. For a choice between options, each option has a gain and a cost. [ketchup](../../../skills/ketchup/SKILL.md#gather-what-changed)

**Visual**:
In a **catch-up**, a picture that shows a result or explains a relationship. Screenshots and recordings show what the work actually displayed. A diagram or chart can explain the facts already available. A Markdown table remains text. [ketchup](../../../skills/ketchup/SKILL.md#visuals)

**Catch-up video**:
A silent landscape video of up to ten slides built from the work's screenshots, recordings, diffs or data. Each slide makes one point, with its subtitle burned into a strip below the picture. The reply carries the operator's **action items** as text, including when the video cannot be rendered. [ketchup-video](../../../skills/ketchup-video/SKILL.md)

**Slide hold**:
The time a slide is fully visible in the rendered **catch-up video**, excluding transitions. Its minimum is one second per three words added. The subtitle and new or changed labels count. The first slide counts all its words. Text inside a screenshot is excluded throughout. [ketchup-video](../../../skills/ketchup-video/SKILL.md#render)
