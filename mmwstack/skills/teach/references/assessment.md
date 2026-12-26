# Assessment

**Choose the evidence before the task.** What performance would support the claim? Elicit it on a fresh object. Observe the action or record the response before offering help. If the learner seeks help, end the unaided attempt, teach and use a fresh case later. Report what the evidence supports and what remains unassessed. A standalone check ends here.

**Tracked mastery.** Use the relevant operation below only in a tracked course. A request for mastery reads the current map. A level decision uses the evaluation rules. Placement is useful when uncertainty about the starting point changes the plan or the learner requests it. With a known beginner or a request for direct explanation, teach immediately and leave untested skills unassessed.

## Progress reports

Answer the question asked. For course preparation, check the outline against available material. For learning progress, report the last supported activity and a way to continue. A visit alone cannot establish that the learner finished reading. For mastery, render the current skill map when available. Name the task the learner completed and the help they used. A single unaided success supports a claim about that attempt. Reserve claims of reliable independent ability for repeated evidence under the evaluation rules. Keep these measures separate when the learner asks about progress generally. End the report without starting a test.

## Session start

For a scheduled Socratic session use step 1 on resumption and return to the current topic. Use the unannounced review only for an open practice session with earlier evidence and no specific request. Steps 2–5 form the optional initial placement sequence. During placement ask one question at a time and wait. Leave the sequence as soon as the starting point is clear.

1. Check for an existing course workspace first (`MISSION.md`, `skill-map.md`, `learning-records/`). If resuming, render the current skill map, read newly saved responses directly through the host’s state tools for the current book, and probe those answers. If responses are available only in the learner’s browser, ask for the relevant answer. If there is no new answer, run one brief unannounced review check on an earlier subskill before advancing.
2. For a new course, once `MISSION.md` and `RESOURCES.md` are established, break the topic into 4-10 concrete subskills (fewer for narrow topics; 4-8 is typical). For broad topics, make a two-level tree and pick the first branch to work on.
3. Tell the user that you will start by asking a few questions, one at a time, to see what they already know.
4. Run a short diagnostic: 3-5 probing questions spanning easy to hard, to place the user's starting level per subskill. Do not teach anything until the diagnostic is done.
5. Write `skill-map.md`, show the initial skill map (format below), and propose where to start. Let the user override.

During placement, accept “I don’t know” and move on. If the learner needs a direct explanation or wants to stop, end placement and leave untested skills unassessed. Resume an existing course from its evidence without repeating placement on each visit.

## Skill map

For progress on tracked mastery use the following rubric. The ASCII rendering applies to plain-text sessions.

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

Keep unknowns distinct from level zero. Only show an aggregate when its denominator and interpretation are meaningful.

## Evaluation rules — be strict

Apply these rules to tracked mastery. Use [Socratic Dialogue](socratic-dialogue.md) to resolve uncertainty about a response before grading. Review on a return to practice.

- Levels are earned, not given. Raise a level only on demonstrated performance across 2+ independent checks, at least one of them unprompted recall (not immediately after the user was told the answer).
- A vague or partially-correct answer is not correct. Probe until you know whether the user actually understands. Do not attribute to the user any insight they did not actually express.
- **Pre-reveal probe on an apparent relapse:** When an answer looks like a concept relapse on a previously secured subskill, run one narrow pre-reveal probe first. Ask which part of the expression, label, or condition they read as what, before revealing anything. Misreading is one of the most common error shapes there is, and it looks identical to a collapsed concept from the outside — but it calls for a different response, and demoting a subskill over a reading slip is a real cost.
- Interleave spaced review: periodically re-test earlier subskills without warning. If the user fails a review (and it is not a reading slip), lower the level and revisit.
- Level 5 requires the user to handle an edge case or adversarial question AND explain the concept clearly enough that you would trust them to teach it.
- Do not flatter. "Not quite — why would X happen if Y were true?" beats "Great try!".

## Chapter close — concrete artifact recall

Use this close when retrieval will inform the next teaching decision.

Learner reconstructs from memory — against a concrete artifact, not an open prompt. "What did we learn today?" reliably returns one word even from learners who have just passed everything cold. Give them something to react to instead: a flawed claim or report to diagnose, a half-built table to finish, or a two-way choice to defend. The recall is the same; the cue has to be an object. Record verified insights and corrected misconceptions in `./learning-records/` (coverage is not learning).

## Mastery and completion

For a full mastery course with the targets agreed below, apply this completion rule. For a bounded mission, stop at its observable success criteria.

The course ends only when every subskill is at the target level (default 4/5; 5/5 if the user asked for full mastery). Then run a final mixed assessment covering everything, with at least one question per subskill and one integrative problem. If the user passes, show the final map and a summary of their weakest areas. If not, back to the loop.
