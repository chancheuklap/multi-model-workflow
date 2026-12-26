# Visual Socratic Book Guide

Use this guide to author, register, migrate or preview a course book. Skip it during pure chat diagnostics or probing turns that do not modify HTML.

For a new course or a change in sequence, follow [Curriculum design](curriculum-design.md). For new or revised instruction, follow [Lesson design](lesson-design.md) before rendering the page. On first entry show what to learn, a worked example and where to go next. Let learners resume a saved step or reopen the explanation without resetting an attempt. Keep the quick reference available for lookup.

## Book layout (one course = one multi-chapter book)

Keep every chapter short enough to complete in one sitting without scrolling through a long monologue. The tutor edits the book in the course workspace. Only `book/` belongs in the preview. Keep the mission, resources, notes, skill map, learning records and saved answers outside the served tree.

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
      │  ├─ 0001-<slug>.html      # Short chapter subpage (1 subskill micro-loop)
      │  └─ 0001b-<slug>.html     # Optional counterexample follow-up subpage
      └─ reference/
         └─ glossary.html         # Compressed quick-reference sheet
```

## Open and update the book

- **Directory references.** Use the host’s portfolio tools to register the course’s `book/` directory once, with `index.html` as its entry point and `purpose: teach` where supported. In a repository, use a repository-relative path so the reference survives a fresh checkout. Reuse its ID and open the same versionless permalink after edits. The current view reads the working tree directly. Never maintain a portfolio copy on this route.
- **Copy-only portfolio.** Publish `book/index.html` and the complete `book/assets/` together to one entry. Refresh that entry from the workspace after edits. Treat the copy as output. Only offer a historical preview if the host can isolate the full snapshot and prevent access to live learner state.
- **No portfolio.** Serve `book/` as the root of a local static preview and open its index. Browsers can block chapter fetches from `file:` URLs.

In a Git workspace, track `book/index.html` and every dependency under `book/assets/`, including chapters, references, scripts, styles, fonts and media. Check for ignored or untracked files. For a saved version, pin the book’s path and full commit ID together. Verify a clean checkout of that commit can load the complete book before advertising the version. Leave uncommitted edits in the current view.

**Read-only history.** For a Git reference, serve the shell and every nested request from the same pinned Git tree. If a file or commit is unavailable, report it missing. Falling back to current assets can quietly change the lesson. Isolate the preview from live learner state, including browser storage, and disable saves and autosaves. Viewing or restoring content must leave responses and progress intact.

**Migrating a copied entry.** Compare the full source and archived trees before switching. Recover missing files into the workspace and resolve divergent edits without overwriting either copy. Convert the existing entry in place to a directory reference. Preserve its ID, permalink, chapter links, version links, annotations and state. Keep prior snapshots available and identify any whose original assets cannot be verified. Reopen the original link and a chapter deep link, compare the saved responses and progress before and after, and check that an older preview serves its own assets without changing live state. If a check fails, keep the original entry and its data available and report the gap.

## Book shell and CORS-safe subpage loading

- Keep `index.html` mounted in the preview iframe so chapter switches preserve theme sync, annotations and state connectivity. Use relative URLs throughout. For example, from `versions/<commit>/index.html`, `fetch('./assets/lessons/0001-example.html')` must load `versions/<commit>/assets/lessons/0001-example.html`. Use the host’s CORS-enabled asset base if the iframe needs one. A root-relative path can escape the selected version.
- Render a compact chapter navigation bar (or sidebar on desktop). Show each subskill’s current `0–5` level badge from private state when available. Omit unknown levels.

## Portable state-bridge adapter (`book/assets/book.js`)

Use one shared adapter for clicks, selections and written explanations. Keep a stable course ID across content versions and stable chapter IDs across title edits.

- For the current book, use the host’s state bridge in the preview and its documented state API in a standalone tab. Both must address the same entry. Where host persistence is unsupported, use `localStorage` with a stable course-specific key and label saves as local to that browser. Preserve existing keys on resume.
- `BookState.load()` returns `{ exists, updatedAt, state }` with an empty `state` for a new course. Surface read failures before attempting to save. Never interpret an unavailable store as a new learner.
- `BookState.save(patch)` merges changed fields into the selected chapter and preserves all other chapters and unrelated state. If the store merges only top-level keys, merge the nested fields before writing. Reject failed writes and keep the draft visible for retry. Never silently switch stores on failure.

Store per-chapter responses under `pages["<chapter-id>"]` with `merge: true` so saving Chapter 2 preserves Chapter 1:

```json
{
  "currentPage": "lessons/0001-simpson-paradox",
  "pages": {
    "lessons/0001-simpson-paradox": {
      "prediction": "down",
      "predictionReason": "Channel mix shifted toward the lower-converting segment.",
      "revealed": true,
      "explanation": "Weighted average dropped because volume shifted to channel B.",
      "flawFound": "The report compared blended rates without holding channel weights constant.",
      "savedAt": "2026-12-19T12:00:00.000Z"
    }
  }
}
```

## Chapter micro-loop and anti-spoiler rules

These steps and the anti-spoiler audit apply to the independent practice case. Put the guided explanation on the learning path before it when prerequisites are missing. Keep the practice outcome hidden even in examples, navigation and captions. Use different inputs or a changed condition. A learner may leave practice to get help without typing a placeholder. Preserve the draft and treat an attempt that used help as assisted. If the host cannot track help, do not claim independence.

**Choose the steps that supply new evidence.** For an applied decision, one written answer can contain both a prediction and its reason. Treat it as the explanation too when it already gives the causal account. Show the outcome on submission and let the learner reveal the reasoning when ready. Keep the separate explanation step for a genuinely new inference. Use a closing error check only when a plausible mistake tests a different skill or boundary. A static page can offer optional elaboration. It cannot infer the quality of free text.

**Preserve the meaning of an attempt.** Let a learner flag an unclear, unrealistic or overly easy case without guessing. Keep that feedback separate from answers, accuracy, level and review priority. Retain any draft. If the decision or evidence changes, give the new case its own ID within the stable lesson and save enough context to reconstruct the prompt. Keep previous attempts paired with their original evidence, including in notes and reviews. Never reset completion or attach an old answer to a new question.

Design each chapter subpage around one concrete phenomenon or decision case:

1. **Concrete scenario and neutral visual**: start with real numbers, a compact table, or a clear diagram rather than an abstract definition.
2. **Prediction commitment before observation**: ask the learner to commit to a prediction and brief reason (allowing "unsure, considering X vs Y" rather than forcing a blind guess) before inspecting the contrast result. Lock the contrast reveal until submission.
3. **Instant contrast reveal**: submitting unlocks the real outcome or counterexample immediately inside the page while keeping the learner's original prediction visible beside the actual outcome. Do not auto-reveal the final causal explanation.
4. **Short written explanation and Save**: prompt for a 1–2 sentence causal explanation and save via `BookState.save(...)`, displaying explicit save confirmation only after the promise resolves (never claim "saved" without confirmed persistence).
5. **Flawed-artifact closing check**: on closing or mastery checks, embed a short table, diagram, or claim with 1–2 planted flaws for the learner to diagnose.

### Pre-publish audit (check before sharing or updating the book)

For changed teaching content, also run the [Teaching quality audit](teaching-quality-audit.md). A working save button alone cannot establish that someone can learn from the page.

- **Book and state** — Open the actual preview and follow a chapter and reference link. Using disposable state, save an answer, reload and verify it survives. Once a second chapter exists, save there too and verify both answers. Check the book files contain no learner data.
- **Full-page anti-spoiler check**: inspect the whole page — not only answer fields — including page titles, section headings, other questions, option phrasing, chart captions, legends, and TOC titles so nothing previews the conclusion before the learner commits (for example, label a figure "Two-channel conversion comparison", not "Simpson's paradox reversal").
- **Zero planning jargon in learner-facing UI**: keep pedagogy planning terms (`Teach-back`, `Jargon Challenge`, `Transfer`, `v1/v2/v3`, `Aporia`, `Elenchus`, `ZPD`) strictly in internal notes and never as visible student headings or badges. Write learner-facing headings as concrete actions ("Predict what happens", "Where did your reasoning stall?", "Explain without these terms", "Where does this analogy break?", "Spot the flaw in this table").
- **Render-time option shuffling**: keep multiple-choice options similar in length and tone, and shuffle option order in `book/assets/book.js` using a deterministic seed per question ID so the correct answer never defaults to slot A.
- **Dual theme and portrait legibility**: declare `:root`, `:root[data-theme="light"]`, `:root[data-theme="dark"]`, and `@media (prefers-color-scheme: dark)` tokens in `book/assets/style.css` without an in-page theme toggle; avoid horizontal overflow at `900–1080px` portrait width.
- **Honest static-page boundaries**: never present a pre-generated page as live AI grading; deterministic reveal and state capture happen in the book, while live reasoning diagnosis happens in chat after reading saved state.
