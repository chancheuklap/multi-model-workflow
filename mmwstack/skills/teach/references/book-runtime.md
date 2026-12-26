# Book runtime

## Book shell and CORS-safe subpage loading

- Keep `index.html` mounted in the preview iframe so chapter switches preserve theme sync, annotations and state connectivity. Use relative URLs throughout. For example, from `versions/<commit>/index.html`, `fetch('./assets/lessons/0001-example.html')` must load `versions/<commit>/assets/lessons/0001-example.html`. Use the host’s CORS-enabled asset base if the iframe needs one. A root-relative path can escape the selected version.
- Render a compact chapter navigation bar (or sidebar on desktop). Show each subskill’s current `0–5` level badge from private state when available. Omit unknown levels.

Drive the contents, current location and next lesson from the same outline. Link directly to the relevant lesson or reference. Move the resume point when the learner advances or chooses a new place to study. Keep it through a lookup, including links from a reference to an earlier example. Use the same rule on reload. Keep a working return path even if persistence is off.

For a session-only activity, keep inputs in memory. Use the adapter below only for persistence. Verify save, reload, failure recovery and independence of unrelated entries with disposable data.

## Portable state-bridge adapter (`book/assets/book.js`)

Use one shared adapter for clicks, selections and written explanations. Keep a stable course ID across content versions and stable chapter IDs across title edits.

- For the current book, use the host’s state bridge in the preview and its documented state API in a standalone tab. Both must address the same entry. Where host persistence is unsupported, use `localStorage` with a stable course-specific key and label saves as local to that browser. Preserve existing keys on resume.
- `BookState.load()` returns `{ exists, updatedAt, state }` with an empty `state` for a new course. Surface read failures before attempting to save. Never interpret an unavailable store as a new learner.
- `BookState.save(patch)` merges changed fields into the selected chapter and preserves all other chapters and unrelated state. If the store merges only top-level keys, merge the nested fields before writing. Reject failed writes and keep the draft visible for retry. Never silently switch stores on failure.

The example fields illustrate a prediction activity. Save only the fields that the selected task uses.

Keep existing state keys stable. For several lessons in a chapter, scope attempts by stable lesson and activity IDs within its entry. Preserve sibling lessons on each save. Include the active lesson and step when a chapter key alone cannot restore the resume point. Derive location from the outline, never from a mastery score or the highest page visited. A missing destination after revision needs a visible route back to the outline.

For a single activity in each chapter, store responses under `pages["<chapter-id>"]` with `merge: true` so saving Chapter 2 preserves Chapter 1:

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

## Revising an active course with saved attempts

**Preserve the meaning of an attempt.** Let a learner flag an unclear, unrealistic or overly easy case without guessing. Keep that feedback separate from answers, accuracy, level and review priority. Retain any draft. If the decision or evidence changes, give the new case its own ID within the stable lesson and save enough context to reconstruct the prompt. Keep previous attempts paired with their original evidence, including in notes and reviews. Never reset completion or attach an old answer to a new question.
