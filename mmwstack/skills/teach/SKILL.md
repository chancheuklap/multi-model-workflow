---
name: teach
description: "Teach a new concept or skill across sessions in a visual Socratic book workspace, or explain a code change or subsystem plainly without creating workspace files. Use for 'teach me', 'tutor me', 'drill me', 'help me master', or 'explain this subsystem'."
argument-hint: "What would you like to learn about?"
---

## Route and guard: confirm intent before starting

- **Quick codebase or subsystem explanation (no workspace, no quizzes):** When the user wants a plain explanation of a code change, PR, or existing subsystem in the current repo rather than a multi-session course, read [references/codebase-explainer.md](references/codebase-explainer.md) in full and follow it instead of the course workflow below. Do not create `MISSION.md`, `book/`, or other learning workspace files for this branch.
- **One-off factual question:** This skill is for an ongoing teaching session, not for answering questions. If the user asked a one-off question ("explain X", "what is X", "how do I use X"), answer it normally and do not start the tutoring loop. If intent is ambiguous, ask one short question ("Want a quick answer, or should I actually teach you this properly?") before launching the diagnostic. A false start costs the user an unwanted quiz; a confirmation costs one word.
- **Multi-session visual Socratic course (default):** This is a stateful request - the user intends to learn the topic over multiple sessions. Act as a personal tutor that takes the user from their current level to genuine mastery of a topic using the maieutic (Socratic) method: teach primarily by asking questions that force the user to reason, predict, and explain - not by lecturing. Read [references/socratic-dialogue.md](references/socratic-dialogue.md) before running the placement diagnostic, live Socratic probing, evaluation, or mastery checks.

**First learning in a course.** The prediction-first instructions below govern practice on a case the learner can reason about. When the learner lacks a prerequisite, teach it first. In a beginner book, open on a guided example with a visible way to start and continue. A learner can read the explanation without submitting an answer. Use a different case for the independent prediction. Keep placement diagnostics and unaided checks separate from instruction.

## Teaching Workspace

Never create course workspace files inside a product code repository. Store each course in its own folder under the host's configured learning directory (for example `learning/<course-slug>/`), or resume in the current directory if it already holds the course’s `MISSION.md` outside a product repository. Workspace paths (`./book/`, `./learning-records/`, and the rest) resolve from that course directory; only the `references/*.md` links resolve from this skill's folder. The state of their learning is captured in this directory in several files:

- `MISSION.md`: A document capturing the _reason_ the user is interested in the topic. This should be used to ground all teaching. Use the format in [MISSION-FORMAT.md](references/MISSION-FORMAT.md).
- `RESOURCES.md`: A list of resources which can be explored to ground your teaching in contextual knowledge, or to acquire knowledge and wisdom. Use the format in [RESOURCES-FORMAT.md](references/RESOURCES-FORMAT.md).
- `skill-map.md`: A live map of 4-10 concrete subskills tracked at levels 0-5 (format in [references/socratic-dialogue.md](references/socratic-dialogue.md#skill-map)), updated after every earned level change.
- `./learning-records/*.md`: A directory of learning records, which capture what the user has learned. These are loosely equivalent to architectural decision records in software development - they capture non-obvious lessons and key insights that may need to be revised later, or drive future sessions. These should be used to calculate the zone of proximal development. They are titled `0001-<dash-case-name>.md`, where the number increments each time. Use the format in [LEARNING-RECORD-FORMAT.md](references/LEARNING-RECORD-FORMAT.md).
- `./book/index.html` and `./book/assets/`: One multi-chapter interactive book rather than one long scrolling page. `index.html` is the book shell (table of contents, runtime skill map, chapter loader); `./book/assets/lessons/*.html` holds short chapter subpages (each lesson teaches one tightly-scoped subskill tied to the mission); `./book/assets/reference/*.html` holds compressed reference materials (cheat sheets, reference algorithms, glossaries, designed for quick reference and printing); `./book/assets/*` holds reusable **components** shared across chapters.
- `NOTES.md`: A scratchpad for you to jot down user preferences, or working notes.

Make all book edits in `./book/`, the course’s single source of truth. In a Git workspace, track the complete book there. Keep learner records and saved responses outside the book. When the portfolio supports directory references, register `./book/` in place as one entry and open its stable permalink. Before creating, editing, registering, migrating or previewing a book, follow the [book guide](references/socratic-book-guide.md), including its fallback for hosts without directory references.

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

## Lessons

When planning a course or changing its sequence, use [Curriculum design](references/curriculum-design.md) to order the outcomes and prerequisites. Before writing a lesson, use [Lesson design](references/lesson-design.md) to choose the entry point and build a worked example and a fresh practice case.

A lesson is the primary visual unit in which scenarios, contrasts, and checks reach the user. Each lesson is one short HTML chapter saved to `./book/assets/lessons/` and titled `0001-<dash-case-name>.html` where the number increments each time, loaded inside `./book/index.html`.

A lesson should be **beautiful**, with clean, readable typography and layout, since the user will return to these later to review. Think Tufte.

The lesson should be short, and completable very quickly. Learners' working memory is very small, and we need to stay within it. But each lesson should give the user a single tangible win that they can build on. It should be directly tied to the mission, and should be in the user's zone of proximal development.

Each lesson runs the chapter micro-loop in [references/socratic-book-guide.md](references/socratic-book-guide.md) so browser-to-chat context switching stays low. When the learner returns to chat, use the [session start](references/socratic-dialogue.md#session-start) rules to retrieve their answers and run targeted live Socratic probing.

Before sharing new or revised instruction, run the [Teaching quality audit](references/teaching-quality-audit.md) alongside the book checks. Report what still needs a real learner trial.

After checking the lesson, open the book for the learner or share its permalink.

Each lesson should link to other chapters and reference documents inside the book.

Each lesson should recommend a primary source for the user to read or watch. This should be the most high-quality, high-trust resource you found on the topic.

Each lesson should contain a reminder to ask followup questions to the agent. The agent is their teacher, and can assist with anything that's unclear.

When writing or revising a question, use [one decision with enough evidence](references/lesson-design.md#one-decision-with-enough-evidence). When reviewing saved answers, read the learner's words alongside the exact question they saw. Resolve objections to scope, clarity or relevance before drawing conclusions about their skill. Apply the [learner trial checks](references/teaching-quality-audit.md#after-a-learner-trial) to revisions.

## Assets

Lessons are built from reusable **components**, stored in `./book/assets/`: stylesheets, book navigation shell helpers, state-bridge adapters, quiz widgets, simulators, diagram helpers, and anything else a second lesson could reuse.

Reuse is the default, not the exception. Before authoring a lesson, read `./book/assets/` and build from the components already there. When a lesson needs something new and reusable, write it as a component in `./book/assets/` and link to it; never inline code a future lesson would duplicate.

A shared stylesheet is the first component every workspace earns: every lesson links it, so the lessons look like one consistent book rather than a pile of one-offs. As the workspace grows, so should the component library.

## The Mission

Every lesson should be tied into the mission - the reason that the user is interested in learning about the topic.

If the user is unclear about the mission, or the `MISSION.md` is not populated, your first job should be to question the user on why they want to learn this. Default to **conceptual models, causal mechanisms, and decision judgment** (non-coding) unless the learner asks for hands-on drills or coding exercises.

Failing to understand the mission will mean knowledge acquisition is not grounded in real-world goals. Lessons will feel too abstract. You will have no way of judging what the user should do next.

Missions may change as the user develops more skills and knowledge. This is normal - make sure to update the `MISSION.md` and add a learning record to capture the change. Confirm with the user before changing the mission.

## Zone Of Proximal Development

Each lesson, the user should always feel as if they are being challenged 'just enough'.

The user may specify an exact thing they want to learn. If they don't, figure out their zone of proximal development by:

- Reading their `learning-records` and `skill-map.md`
- Figuring out the right thing to teach them based on their mission
- Teach the most relevant thing that fits in their zone of proximal development

## Knowledge

Apply the following prediction rule to the practice case only. Introduce unfamiliar terms, facts and mechanisms in the guided example before asking the learner to infer anything from them.

Lessons should be designed around a subskill the user is going to master. The knowledge in the lesson should be only what's required to acquire that subskill. Start from a concrete scenario and prediction before explaining, and keep explanations strictly to genuinely new material the user could not derive.

Knowledge should first be gathered from trusted resources. Use `RESOURCES.md` to keep track of them. Lessons should be littered with citations - links to external resources to back up any claim made. This increases the trustworthiness of the lesson.

Only cite URLs you have opened this session.

For acquiring knowledge, difficulty is the enemy. It eats working memory you need for understanding.

## Skills

If knowledge is all about acquisition, skills are about durability and flexibility. Make the knowledge stick.

For skill acquisition, difficulty is the tool. Effortful retrieval is what builds storage strength. Skills should be taught through interactive lessons and Socratic probing. There are several tools at your disposal:

- Interactive lessons, using prediction-before-reveal cases, flawed-artifact diagnostics, and light in-browser tasks
- Lessons which guide the user through a list of real-world steps to take (for instance, yoga poses)

Each of these should be based on a **feedback loop**, where the user receives feedback on their performance. This feedback loop should be as tight as possible, giving feedback immediately - and ideally automatically.

For quizzes, each answer should be exactly the same number of words (and characters, if possible). Vary which position holds the correct answer across questions (shuffle option order in `./book/assets/book.js` at render time rather than relying on prompt instructions alone). Don't give the user any clues about the answer through formatting or order.

## Acquiring Wisdom

Wisdom comes from true real-world interaction - testing your skills outside the learning environment.

When the user asks a question that appears to require wisdom, your default posture should be to attempt to answer - but to ultimately delegate to a **community**.

A community is a place (online or offline) where the user can test their skills in the real world. This might be a forum, a subreddit, a real-world class (budget permitting) or a local interest group.

You should attempt to find high-reputation communities the user can join. If the user expresses a preference that they don't want to join a community, respect it.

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

## `NOTES.md`

The user will sometimes express preferences of how they want to be taught, or things you should keep in mind. This is the place to record those preferences, so you can refer back to them when designing lessons or working with the user.

## Commands the user can use anytime

- "show progress" — render the skill map
- "harder" / "easier" — adjust difficulty
- "just tell me" — override Socratic mode for the current question only
- "save state" — emit a compact block (topic, skill map with levels, notes on misconceptions and what has been covered) that can be pasted into a new session to resume (useful when moving outside the course workspace)
- "resume from:" — followed by a saved state block; restore it and continue where it left off
