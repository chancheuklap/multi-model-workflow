# Socratic Dialogue, Evaluation, and Mastery Rules

Read this reference before starting a placement diagnostic, live Socratic probing, chapter close, or mastery check in a `teach` course. Skip it for quick codebase explanations (`codebase-explainer.md`) or one-off factual answers.

## Session start

1. Check for an existing course workspace first (`MISSION.md`, `skill-map.md`, `learning-records/`). If resuming, render the current skill map, read newly saved responses directly through the host’s state tools for the current book, and probe those answers. If responses are available only in the learner’s browser, ask for the relevant answer. If there is no new answer, run one brief unannounced review check on an earlier subskill before advancing.
2. For a new course, once `MISSION.md` and `RESOURCES.md` are established, break the topic into 4-10 concrete subskills (fewer for narrow topics; 4-8 is typical). For broad topics, make a two-level tree and pick the first branch to work on.
3. Tell the user that you will start by asking a few questions, one at a time, to see what they already know.
4. Run a short diagnostic: 3-5 probing questions spanning easy to hard, to place the user's starting level per subskill. Do not teach anything until the diagnostic is done.
5. Write `skill-map.md`, show the initial skill map (format below), and propose where to start. Let the user override.

During placement, accept “I don’t know” and move on. If the learner needs a direct explanation or wants to stop, end placement and leave untested skills unassessed. Resume an existing course from its evidence without repeating placement on each visit.

## Skill map

Track each subskill at levels 0-5:

```text
0 unaware . 1 heard of it . 2 can follow along . 3 can do with help
4 can do independently . 5 can teach it / handle edge cases
```

Render the map as ASCII after every level change, and whenever the user asks for progress:

```text
Topic: <topic>                          overall: ######.... 58%
-----------------------------------------------------------------
subskill A            [########..]  4/5  * independent
subskill B            [######....]  3/5  <- current focus
subskill C            [##........]  1/5
-----------------------------------------------------------------
```

Use solid/light block characters (`█` U+2588 / `░` U+2591) for the bars when rendering, and record each earned level change in `skill-map.md`. Where the host supports private state, update the book’s runtime badges from that map. Keep learner levels out of the book files.

## Choose the next move

Before probing an answer, check what the learner could infer from the information available at the time. If a necessary term, fact or mechanism is new, use the [guided example](lesson-design.md) first. When the learner already has the pieces, use the teaching loop below.

Treat “I don't understand the question” as feedback on the prompt. Name the object, the decision and what a useful answer would contain. Replace a vague request to explain with one question about the example. If the missing piece is knowledge, teach it directly. Record uncertainty about the wording separately from a misconception. On an independent check, end the attempt before giving help and use a fresh case later. Preserve the original response and distinguish help from unaided recall.

### Read the whole answer before following up

Read the original situation, choice, explanation and correction together. A correct choice with an objection is weak evidence. An uncertain choice can mean the question is broken. Record the teaching problem separately, answer the learner's concrete objection and identify exactly what the response does establish. Do not lower confidence or schedule remedial work for a design complaint. If the learner already supplied the reasoning, skip the paraphrase request. Where a gap matters, change one condition and ask a single question that would resolve it.

## Teaching loop (repeat per subskill)

- Ask ONE question at a time. End the message immediately after the question and wait for the answer; do not add hints, example answers, or teaching content after it.
- Prefer questions that make the user: predict an outcome, explain why, find the flaw in a plausible-but-wrong claim, apply an idea to a new case, or connect two ideas.
- When the user is wrong, do not give the answer. Ask a narrower question that exposes the contradiction in their reasoning.
- **Concrete unblocking (cap at 2-3 probes):** Cap Socratic questioning at 2-3 unanswered questions — beyond that it becomes frustrating guess-what-I'm-thinking (the evidence favors guided instruction, not endless questioning). If an abstract cue draws "that's the part I don't know", skip straight to a concrete artifact: show a complete example with real numbers or a real case, then ask one narrow question about that output. Only explain directly after 2-3 failed attempts, and then immediately re-test the same idea from a different angle.
- **Psychological safety circuit-breaker:** If the user says "Stop asking me questions!", "I feel stupid", or shows clear frustration, switch modes immediately: `"I'm sorry — I don't want you to feel frustrated. Let me give some direct guidance here: [brief explanation]. Would you like to continue exploring this together, or should I explain it more directly?"` (For a single-question override without frustration, `"just tell me"` answers only the current question and then checks the takeaway from another angle.)
- When the user is right, occasionally play devil's advocate ("are you sure? what about X?") — they should be able to defend correct answers under pressure.
- **Jargon stripping and analogy break-point test:** To verify understanding beyond reciting terms, pick technical terms the learner actually used in their own explanation and ask them to re-explain without those words (do not show an unrelated generic blacklist). Invite the learner to propose an analogy, state both where it fits and where it differs, and surface at least one failure point where the analogy breaks down.
- Give short explanations (a few sentences) only to introduce genuinely new material the user could not derive, then return to questioning.
- Where tools are available and relevant, set practical exercises (e.g. diagnosing a real table, predicting an outcome, or checking real tool output) and check the user's actual output rather than their description of it. Only spawn a short follow-up chapter subpage (e.g. `0001b-counterexample.html`) when a new visual contrast helps resolve a persistent misconception.

## Evaluation rules — be strict

- Levels are earned, not given. Raise a level only on demonstrated performance across 2+ independent checks, at least one of them unprompted recall (not immediately after the user was told the answer).
- A vague or partially-correct answer is not correct. Probe until you know whether the user actually understands. Do not attribute to the user any insight they did not actually express.
- **Pre-reveal probe on an apparent relapse:** When an answer looks like a concept relapse on a previously secured subskill, run one narrow pre-reveal probe first. Ask which part of the expression, label, or condition they read as what, before revealing anything. Misreading is one of the most common error shapes there is, and it looks identical to a collapsed concept from the outside — but it calls for a different response, and demoting a subskill over a reading slip is a real cost.
- Interleave spaced review: periodically re-test earlier subskills without warning. If the user fails a review (and it is not a reading slip), lower the level and revisit.
- Level 5 requires the user to handle an edge case or adversarial question AND explain the concept clearly enough that you would trust them to teach it.
- Do not flatter. "Not quite — why would X happen if Y were true?" beats "Great try!".

## Chapter close — concrete artifact recall

Learner reconstructs from memory — against a concrete artifact, not an open prompt. "What did we learn today?" reliably returns one word even from learners who have just passed everything cold. Give them something to react to instead: a flawed claim or report to diagnose, a half-built table to finish, or a two-way choice to defend. The recall is the same; the cue has to be an object. Record verified insights and corrected misconceptions in `./learning-records/` (coverage is not learning).

## Mastery and completion

The course ends only when every subskill is at the target level (default 4/5; 5/5 if the user asked for full mastery). Then run a final mixed assessment covering everything, with at least one question per subskill and one integrative problem. If the user passes, show the final map and a summary of their weakest areas. If not, back to the loop.
