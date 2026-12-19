# Visual Socratic Book Guide

Read this reference before authoring or updating HTML book files under `./book/` for a `teach` course. Skip it during pure chat diagnostics or probing turns that do not modify HTML.

## Book layout (one course = one multi-chapter book)

Keep every chapter short enough to complete in one sitting without scrolling through a long monologue. Archive `book/index.html` with its companion `book/assets/` directory as a single portfolio entry (`purpose: teach` when supported):

```text
<course-workspace>/
├─ MISSION.md
├─ RESOURCES.md
├─ skill-map.md
├─ NOTES.md
├─ learning-records/
│  └─ 0001-<slug>.md
└─ book/
   ├─ index.html                  # Book shell: TOC, 0-5 skill map, chapter loader
   └─ assets/
      ├─ style.css                # Shared dual-theme typography and layout
      ├─ book.js                  # Chapter router, state-bridge adapter, quiz shuffler
      ├─ lessons/
      │  ├─ 0001-<slug>.html      # Short chapter subpage (1 subskill micro-loop)
      │  └─ 0001b-<slug>.html     # Optional counterexample follow-up subpage
      └─ reference/
         └─ glossary.html         # Compressed quick-reference sheet
```

## Book shell and CORS-safe subpage loading

- Keep `book/index.html` mounted inside the host preview iframe and load chapter fragments from `assets/lessons/*.html` and `assets/reference/*.html` via `fetch(...)` (companion `assets/` are served with CORS headers). Staying inside `index.html` preserves theme sync, annotations, and state-bridge connectivity across chapter switches.
- Render a compact chapter navigation bar (or sidebar on desktop) showing each subskill's current `0–5` level badge so the learner sees the whole course at a glance.

## Portable state-bridge adapter (`book/assets/book.js`)

Use one shared adapter in `book/assets/book.js` so clicks, selections, and written explanations persist across browser reloads, artifact version updates (`v1` -> `v2`), standalone tabs, and offline viewing:

```js
export const BookState = {
  async load() {
    if (window.__pfState && typeof window.__pfState.load === 'function') {
      return window.__pfState.load();
    }
    const id = detectStandaloneArtifactId();
    if (id) {
      const res = await fetch('/api/state?id=' + encodeURIComponent(id), { cache: 'no-store' });
      if (res.ok) return res.json();
    }
    try {
      const raw = localStorage.getItem(localKey());
      return { exists: Boolean(raw), updatedAt: null, state: raw ? JSON.parse(raw) : {} };
    } catch {
      return { exists: false, updatedAt: null, state: {} };
    }
  },
  async save(patch) {
    if (window.__pfState && typeof window.__pfState.save === 'function') {
      return window.__pfState.save(patch, { merge: true });
    }
    const id = detectStandaloneArtifactId();
    if (id) {
      const res = await fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, state: patch, merge: true }),
      });
      if (res.ok) return res.json();
    }
    try {
      const cur = (await this.load()).state || {};
      const next = { ...cur, ...patch, pages: { ...(cur.pages || {}), ...(patch.pages || {}) } };
      localStorage.setItem(localKey(), JSON.stringify(next));
      return { exists: true, updatedAt: new Date().toISOString(), state: next };
    } catch {
      return { exists: false, updatedAt: null, state: patch };
    }
  },
};

function detectStandaloneArtifactId() {
  if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(location.origin)) return null;
  const match = /^\/files\/([^/]+\/[^/]+\/[^/]+)\//.exec(location.pathname);
  return match ? decodeURIComponent(match[1]) : null;
}

function localKey() {
  return 'mmw-teach-state:' + (document.title || 'book');
}
```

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

Design each chapter subpage around one concrete phenomenon or decision case:

1. **Concrete scenario and neutral visual**: start with real numbers, a compact table, or a clear diagram rather than an abstract definition.
2. **Prediction commitment before observation**: ask the learner to commit to a prediction and brief reason (allowing "unsure, considering X vs Y" rather than forcing a blind guess) before inspecting the contrast result. Lock the contrast reveal until submission.
3. **Instant contrast reveal**: submitting unlocks the real outcome or counterexample immediately inside the page while keeping the learner's original prediction visible beside the actual outcome. Do not auto-reveal the final causal explanation.
4. **Short written explanation and Save**: prompt for a 1–2 sentence causal explanation and save via `BookState.save(...)`, displaying explicit save confirmation only after the promise resolves (never claim "saved" without confirmed persistence).
5. **Flawed-artifact closing check**: on closing or mastery checks, embed a short table, diagram, or claim with 1–2 planted flaws for the learner to diagnose.

### Pre-publish audit (check before archiving or updating the book)

- **Full-page anti-spoiler check**: inspect the whole page — not only answer fields — including page titles, section headings, other questions, option phrasing, chart captions, legends, and TOC titles so nothing previews the conclusion before the learner commits (for example, label a figure "Two-channel conversion comparison", not "Simpson's paradox reversal").
- **Zero planning jargon in learner-facing UI**: keep pedagogy planning terms (`Teach-back`, `Jargon Challenge`, `Transfer`, `v1/v2/v3`, `Aporia`, `Elenchus`, `ZPD`) strictly in internal notes and never as visible student headings or badges. Write learner-facing headings as concrete actions ("Predict what happens", "Where did your reasoning stall?", "Explain without these terms", "Where does this analogy break?", "Spot the flaw in this table").
- **Render-time option shuffling**: keep multiple-choice options similar in length and tone, and shuffle option order in `book/assets/book.js` using a deterministic seed per question ID so the correct answer never defaults to slot A.
- **Dual theme and portrait legibility**: declare `:root`, `:root[data-theme="light"]`, `:root[data-theme="dark"]`, and `@media (prefers-color-scheme: dark)` tokens in `book/assets/style.css` without an in-page theme toggle; avoid horizontal overflow at `900–1080px` portrait width.
- **Honest static-page boundaries**: never present a pre-generated page as live AI grading; deterministic reveal and state capture happen in the book, while live reasoning diagnosis happens in chat after reading saved state.
