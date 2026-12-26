# Visual Socratic Book Guide

Use this guide to author, register, migrate or preview a course book. Skip it during pure chat diagnostics or probing turns that do not modify HTML.

For a new course or a change in sequence, follow [Curriculum design](curriculum-design.md). For new or revised instruction, follow [Lesson design](lesson-design.md) before rendering the page. On first entry show what to learn, a worked example and where to go next. Let learners resume a saved step or reopen the explanation without resetting an attempt. Keep the quick reference available for lookup.

**Select the output.** A disposable pilot needs a working preview of the requested material with temporary interactions. Use one obvious starting point. Keep the explanation readable without a submission. End at the agreed boundary. For a continuing course use the workspace layout below. Both share the design and preview checks.

## Find your way through the book

Use the [course outline](curriculum-design.md#shape-the-whole-course) for both the overview and nearby navigation. Distinguish available material from future plans. Show the purpose of the current chapter, which lesson is open and how to continue or return. Label a page count by what it counts. At the last step say whether the lesson, chapter or course ends here.

A page carries as much of a lesson as the reader can follow. Several steps can share one page. A longer example can run across pages. Keep enough explanation in the book to follow the example without the original conversation. Use chat for individual questions and coaching. Let a reader look up a fact and return without losing their place.

## Present a lesson

For a compact book with one lesson per chapter, use this layout.

A lesson is the primary visual unit in which scenarios, contrasts, and checks reach the user. Each lesson is one short HTML chapter saved to `./book/assets/lessons/` and titled `0001-<dash-case-name>.html` where the number increments each time, loaded inside `./book/index.html`.

For a chapter with several lessons, group their pages under the shared outcome in the outline. Keep each lesson independently reachable. Use stable destinations for steps that need a direct link.

A lesson should be **beautiful**, with clean, readable typography and layout, since the user will return to these later to review. Think Tufte.

Each lesson should link to other chapters and reference documents inside the book.

Each lesson should recommend a primary source for the user to read or watch. This should be the most high-quality, high-trust resource you found on the topic.

Each lesson should contain a reminder to ask followup questions to the agent. The agent is their teacher, and can assist with anything that's unclear.

Use shared navigation for recurring links and the follow-up invitation. Place additional source detail beside the claim it supports or in a linked reference.

## Book layout (one course = one book)

Keep every lesson short enough to complete in one sitting without scrolling through a long monologue. The tutor edits the book in the course workspace. Only `book/` belongs in the preview. Keep the mission, resources, notes, skill map, learning records and saved answers outside the served tree.

```text
<course-workspace>/
├─ MISSION.md
├─ RESOURCES.md
├─ skill-map.md
├─ NOTES.md
├─ learning-records/
│  └─ 0001-<slug>.md
└─ book/
   ├─ index.html                  # Book shell: TOC, runtime skill map, chapter loader
   └─ assets/
      ├─ style.css                # Shared dual-theme typography and layout
      ├─ book.js                  # Chapter router, state-bridge adapter, quiz shuffler
      ├─ lessons/
      │  ├─ 0001-<slug>.html      # Lesson page
      │  └─ 0001b-<slug>.html     # Optional counterexample follow-up subpage
      └─ reference/
         └─ glossary.html         # Compressed quick-reference sheet
```

## Assets

Lessons are built from reusable **components**, stored in `./book/assets/`: stylesheets, book navigation shell helpers, state-bridge adapters, quiz widgets, simulators, diagram helpers, and anything else a second lesson could reuse.

Reuse is the default, not the exception. Before authoring a lesson, read `./book/assets/` and build from the components already there. When a lesson needs something new and reusable, write it as a component in `./book/assets/` and link to it; never inline code a future lesson would duplicate.

A shared stylesheet is the first component every workspace earns: every lesson links it, so the lessons look like one consistent book rather than a pile of one-offs. As the workspace grows, so should the component library.

## Reference Documents

While creating lessons, you should also create reference documents in `./book/assets/reference/`. Lessons can reference these documents - they are useful for tracking raw units of knowledge useful across lessons.

Lessons will rarely be revisited later - reference documents will be. They should be the compressed essence of the lesson, in a format designed for quick reference.

Some learning topics lend themselves to reference:

- Syntax and code snippets for programming
- Algorithms and flowcharts for processes
- Yoga poses and sequences for yoga
- Exercises and routines for fitness
- Glossaries for any topic with its own nomenclature

Glossaries, in particular, are an essential reference. Once one is created, it should be adhered to in every lesson.

## Select the delivery path

- **Practice.** Use [Practice design](practice-design.md) for activities. For lessons built around independent prediction with a contrast, use this integration.

Each lesson runs the chapter micro-loop in [Practice design](practice-design.md#chapter-micro-loop-and-anti-spoiler-rules) so browser-to-chat context switching stays low. When a tracked Socratic session resumes, use the [session start](assessment.md#session-start) rules to retrieve their answers and run targeted live Socratic probing.

- **Interactive book.** Use [Book runtime](book-runtime.md) for subpage loading and, where requested, saved state. Confirm that navigation and any selected storage work in the actual preview.
- **Publication, registration, migration or historical preview.** Follow [Portfolio integration](portfolio-integration.md) for the requested operation. Return with the verified entry or local preview. A disposable trial uses an isolated local preview without registration.

## Pre-publish audit (check before sharing or updating the book)

For changed teaching content, also run the [Teaching quality audit](teaching-quality-audit.md). A working save button alone cannot establish that someone can learn from the page.

Apply the relevant checks to the features present. Inspect a pilot using its actual delivery format. A static explanation needs no storage, quizzes or historical data.

- **Book and state** — Open the actual preview and follow a chapter and reference link. For a book with persistence, use disposable state to save an answer, reload and verify it survives. Once a second chapter exists, save there too and verify both answers. Check the book files contain no learner data.

- **Full-page anti-spoiler check**: for an independent prediction, inspect the whole page — not only answer fields — including page titles, section headings, other questions, option phrasing, chart captions, legends, and TOC titles so nothing previews the conclusion before the learner commits (for example, label a figure "Two-channel conversion comparison", not "Simpson's paradox reversal").
- **Zero planning jargon in learner-facing UI**: keep pedagogy planning terms (`Teach-back`, `Jargon Challenge`, `Transfer`, `v1/v2/v3`, `Aporia`, `Elenchus`, `ZPD`) strictly in internal notes and never as visible student headings or badges. Write learner-facing headings as concrete actions ("Predict what happens", "Where did your reasoning stall?", "Explain without these terms", "Where does this analogy break?", "Spot the flaw in this table").
- **Render-time option shuffling**: for unordered alternatives, keep multiple-choice options similar in length and tone, and shuffle option order in `book/assets/book.js` using a deterministic seed per question ID so the correct answer never defaults to slot A.
- **Dual theme and portrait legibility**: declare `:root`, `:root[data-theme="light"]`, `:root[data-theme="dark"]`, and `@media (prefers-color-scheme: dark)` tokens in `book/assets/style.css` without an in-page theme toggle; avoid horizontal overflow at `900–1080px` portrait width.
- **Honest static-page boundaries**: never present a pre-generated page as live AI grading; deterministic reveal and state capture happen in the book, while live reasoning diagnosis happens in chat after reading saved state.

After checking the lesson, open the book for the learner or share its permalink.
