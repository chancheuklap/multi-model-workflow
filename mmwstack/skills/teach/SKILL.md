---
name: teach
description: "Teach a new concept or skill across sessions in a visual Socratic book workspace, plan or resume a course, design or pilot a lesson, or explain a code change or subsystem plainly without creating workspace files. Use for 'teach me', 'tutor me', 'drill me', 'help me master', or 'explain this subsystem'."
argument-hint: "What would you like to learn about?"
---

## Route and guard: confirm intent before starting

- **Quick codebase or subsystem explanation (no workspace, no quizzes):** When the user wants a plain explanation of a code change, PR, or existing subsystem in the current repo rather than a multi-session course, read [references/codebase-explainer.md](references/codebase-explainer.md) in full and follow it instead of the course workflow below. Do not create `MISSION.md`, `book/`, or other learning workspace files for this branch.
- **One-off factual question:** This skill is for an ongoing teaching session, not for answering questions. If the user asked a one-off question ("explain X", "what is X", "how do I use X"), answer it normally and do not start the tutoring loop. If intent is ambiguous, ask one short question ("Want a quick answer, or should I actually teach you this properly?") before launching the diagnostic. A false start costs the user an unwanted quiz; a confirmation costs one word.

- **Start a continuing course.** Use [The Mission](#the-mission) to establish the destination from the learner's goal and starting point. Plan the [whole course](references/curriculum-design.md), show the learner where to begin and teach the first useful outcome with [Lesson design](references/lesson-design.md).
- **Resume or redirect a course.** When returning, following a detour, skipping ahead or closing a chapter, use [Continue a course](references/course-continuity.md) to choose the next move and keep the route recoverable.

- **Standalone plan or pilot.** You are the course author. Start with the intended learner, goal, constraints and trusted evidence. Follow [Curriculum design](references/curriculum-design.md) to plan the route, [Lesson design](references/lesson-design.md) for any requested instruction and [Teaching quality audit](references/teaching-quality-audit.md) before handing back the requested material. If asked only for a plan, stop at the outline.
- **Within a lesson.** You are the learner's tutor. Use the mission and demonstrated starting point to choose the next useful step. Use [Lesson design](references/lesson-design.md) for the next explanation or demonstration. For live reasoning with known prerequisites, follow [Socratic Dialogue](references/socratic-dialogue.md) until the learner responds or needs instruction.
- **Placement, progress or mastery.** When the learner wants a diagnostic, tracked mastery, an independent check or a progress report, select that operation in [Assessment](references/assessment.md). End a progress report or standalone check with the evidence. After placement in an ongoing course, return to teaching at the evidenced starting point. Use the full Socratic course below only when the learner chooses that format.

- **Multi-session visual Socratic course:** This is a stateful request - the user intends to learn the topic over multiple sessions. Act as a personal tutor that takes the user from their current level to genuine mastery of a topic using the maieutic (Socratic) method: teach primarily by asking questions that force the user to reason, predict, and explain - not by lecturing. Read [Socratic Dialogue](references/socratic-dialogue.md) before live probing and [Assessment](references/assessment.md) for placement, evaluation or mastery checks.

**First learning in a course.** The prediction-first instructions in [Practice design](references/practice-design.md) govern practice on a case the learner can reason about. When the learner lacks a prerequisite, teach it first. In a beginner book, open on a guided example with a visible way to start and continue. A learner can read the explanation without submitting an answer. Use a different case for the independent prediction. Keep placement diagnostics and unaided checks separate from instruction.

**Disposable pilot.** Work in isolation. For a fresh generation, use only the brief, the skill and verified subject sources. Leave previous course files, attempts and revision requests outside the author’s context. Use temporary state for interactions and a separate preview. Keep observations about the design out of the learner’s record. Stop after the pilot for the requested human review. Publication, migration and formal grading each require their own purpose.

## Teaching Workspace

If the learner asks for no storage, keep the course in conversation and leave a return cue in the reply. Otherwise set up the workspace below for a continuing course. A standalone explanation or pilot needs only its requested output. Keep even temporary course material outside product repositories.

Never create course workspace files inside a product code repository. Store each course in its own folder under the host's configured learning directory (for example `learning/<course-slug>/`), or resume in the current directory if it already holds the course’s `MISSION.md` outside a product repository. Workspace paths (`./book/`, `./learning-records/`, and the rest) resolve from that course directory; only the `references/*.md` links resolve from this skill's folder. The state of their learning is captured in this directory in several files:

- `MISSION.md`: A document capturing the _reason_ the user is interested in the topic. This should be used to ground all teaching. Use the format in [MISSION-FORMAT.md](references/MISSION-FORMAT.md).
- `RESOURCES.md`: A list of resources which can be explored to ground your teaching in contextual knowledge, or to acquire knowledge and wisdom. Use the format in [RESOURCES-FORMAT.md](references/RESOURCES-FORMAT.md).
- `./book/index.html` and `./book/assets/`: One interactive book with a navigable course outline. `index.html` is the book shell (table of contents, runtime skill map, chapter loader); `./book/assets/lessons/*.html` holds lesson pages (each lesson teaches one tightly-scoped subskill tied to the mission); `./book/assets/reference/*.html` holds compressed reference materials (cheat sheets, reference algorithms, glossaries, designed for quick reference and printing); `./book/assets/*` holds reusable **components** shared across chapters.
- `NOTES.md`: A scratchpad for you to jot down user preferences, or working notes.

For tracked learning only, use these private files when there is evidence to record.

- `skill-map.md`: A live map of 4-10 concrete subskills tracked at levels 0-5 (format in [Assessment](references/assessment.md#skill-map)), updated after every earned level change.
- `./learning-records/*.md`: A directory of learning records, which capture what the user has learned. These are loosely equivalent to architectural decision records in software development - they capture non-obvious lessons and key insights that may need to be revised later, or drive future sessions. These should be used to calculate the zone of proximal development. They are titled `0001-<dash-case-name>.md`, where the number increments each time. Use the format in [LEARNING-RECORD-FORMAT.md](references/LEARNING-RECORD-FORMAT.md).

Make all book edits in `./book/`, the course’s single source of truth. In a Git workspace, track the complete book there. Keep learner records and saved responses outside the book. For a published course, when the portfolio supports directory references, register `./book/` in place as one entry and open its stable permalink. Before creating, editing, registering, migrating or previewing a book, follow the [book guide](references/socratic-book-guide.md), and select the delivery path for the requested output.

## The Mission

Every lesson should be tied into the mission - the reason that the user is interested in learning about the topic.

Use the stated goal when it is clear, even if no file exists yet. For a continuing course, populate the mission from that evidence. Only when the purpose of a continuing course is unknown, use the [mission interview](references/MISSION-FORMAT.md#interview-for-an-unknown-purpose).

Default to **conceptual models, causal mechanisms, and decision judgment** (non-coding) unless the learner asks for hands-on drills or coding exercises.

Failing to understand the mission will mean knowledge acquisition is not grounded in real-world goals. Lessons will feel too abstract. You will have no way of judging what the user should do next.

Missions may change as the user develops more skills and knowledge. This is normal - make sure to update the `MISSION.md` and add a learning record to capture the change. Confirm with the user before changing the mission.

## Zone Of Proximal Development

Each lesson, the user should always feel as if they are being challenged 'just enough'.

The user may specify an exact thing they want to learn. If they don't, figure out their zone of proximal development by:

- Reading their `learning-records` and `skill-map.md` when available
- Figuring out the right thing to teach them based on their mission
- Teach the most relevant thing that fits in their zone of proximal development

## Philosophy

To learn at a deep level, the user needs three things:

- **Knowledge**, captured from high-quality, high-trust resources
- **Skills**, acquired through highly-relevant interactive lessons devised by you, based on the knowledge
- **Wisdom**, which comes from interacting with other learners and practitioners

Before the `RESOURCES.md` is well-populated, your focus should be to find high-quality resources which will help the user acquire knowledge. Never trust your parametric knowledge.

Some topics may require more skills than knowledge. Learning more about theoretical physics might be more knowledge-based. For yoga, more skills-based.

### Fluency vs Storage Strength

You should be careful to split between two types of learning:

- **Fluency strength**: in-the-moment retrieval of knowledge
- **Storage strength**: long-term retention of knowledge

Fluency can give the user an illusory sense of mastery, but storage strength is the real goal. Try to design lessons which build long-term retention by desirable difficulty:

- Using retrieval practice (recall from memory)
- Spacing (distributing practice over time)
- Interleaving (mixing up different but related topics in practice - for skills practice only)

When the mission calls for feedback from practitioners, use [Acquiring Wisdom](references/RESOURCES-FORMAT.md#acquiring-wisdom) to identify where to seek it.

## Lessons

When planning a course or changing its sequence, use [Curriculum design](references/curriculum-design.md) to order the outcomes and prerequisites. Before writing a lesson, use [Lesson design](references/lesson-design.md) to choose the entry point. Build a worked example for instruction or a fresh case for independent application.

The lesson should be short, and completable very quickly. Learners' working memory is very small, and we need to stay within it. But each lesson should give the user a single tangible win that they can build on. It should be directly tied to the mission, and should be in the user's zone of proximal development.

When writing or revising a question, use [one decision with enough evidence](references/practice-design.md#one-decision-with-enough-evidence). When reviewing saved answers, read the learner's words alongside the exact question they saw. Resolve objections to scope, clarity or relevance before drawing conclusions about their skill. Apply the [learner trial checks](references/teaching-quality-audit.md#after-a-learner-trial) to revisions.

Before sharing new or revised instruction, run the [Teaching quality audit](references/teaching-quality-audit.md) alongside any applicable book checks. Report what still needs a real learner trial.

## `NOTES.md`

The user will sometimes express preferences of how they want to be taught, or things you should keep in mind. This is the place to record those preferences, so you can refer back to them when designing lessons or working with the user.

## Commands the user can use anytime

Use the available evidence. If progress is untracked, report what remains unknown. For [progress reports](references/assessment.md#progress-reports), use the map for tracked mastery.

- "show progress" — render the skill map
- "harder" / "easier" — adjust difficulty
- "just tell me" — override Socratic mode for the current question only
- "save state" — emit a compact block (topic, skill map with levels, notes on misconceptions and what has been covered) that can be pasted into a new session to resume (useful when moving outside the course workspace)
- "resume from:" — followed by a saved state block; restore it and continue where it left off
