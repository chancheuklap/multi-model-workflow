# Practice design

## Skills

If knowledge is all about acquisition, skills are about durability and flexibility. Make the knowledge stick.

For skill acquisition, difficulty is the tool. Effortful retrieval is what builds storage strength. Skills should be taught through interactive lessons and Socratic probing. There are several tools at your disposal:

- Interactive lessons, using prediction-before-reveal cases, flawed-artifact diagnostics, and light in-browser tasks
- Lessons which guide the user through a list of real-world steps to take (for instance, yoga poses)

Each of these should be based on a **feedback loop**, where the user receives feedback on their performance. This feedback loop should be as tight as possible, giving feedback immediately - and ideally automatically.

**Select an activity.** Ask what the learner could do now that reading alone would not show. Let the artifact itself supply evidence where possible. For example, have them correct a misaligned row and inspect the result. Skip an extra written justification when the action makes the reasoning clear. Use the following branches independently.

## One decision with enough evidence

Start from a decision the learner will actually make. Write down privately what a competent person could reasonably conclude, which facts support it and what would change the decision. If the learner already showed this distinction, vary a meaningful condition or move on. Keep rare hazards as brief warnings near the related action unless handling that hazard is the learning goal.

Write a self-contained situation in sentences. Identify the actor, intention, relevant constraints and the specific decision. Show the document, request or measurements that person would see. A diagram can organize the evidence. A row of labels cannot tell the learner what happened. Mark simulations and distinguish reported observations from assumptions.

- For amounts, define where the comparison starts and ends, what it includes, units and conversion basis. Distinguish a limit, an estimate and a settled amount. Do not ask for a unique total when an input is unknown.
- For a decision under uncertainty, state which evidence is available. If missing information is the point, ask what to check before acting. Accept a justified conditional answer.
- Try the strongest alternative reading. If two careful readers could give different defensible answers, repair the wording or scope. Avoid contrived mistakes whose absurdity gives away the answer.

For example, “Order 12 / received 5 / another 6” leaves the status of the last six ambiguous. Instead, show one order for twelve items, a signed receipt for five of them and a dispatch notice for six others still in transit. Ask “How many of the twelve items are covered by neither document, and which quantities did you use?” The learner can reconcile the documents without speculating about what will arrive.

## Move to practice

Change a condition so repeating the example's conclusion will not solve the task. A second slip lists six cups but its parcel is still in transit. Ask “Which parcel would you check before reporting a missing item?” Give a concrete way to answer. Avoid a generic “Explain your reasoning” when the task needs a specific observation.

For feedback, show the effect of the learner’s action or give a worked solution for comparison. For a new inference, invite the learner to explain the cause. For an independent check, follow [Assessment](assessment.md).

## Prediction and observation

Apply the following prediction rule to the practice case only. Introduce unfamiliar terms, facts and mechanisms in the guided example before asking the learner to infer anything from them.

Start from a concrete scenario and prediction before explaining, and keep explanations strictly to genuinely new material the user could not derive.

## Chapter micro-loop and anti-spoiler rules

Use for independent prediction practice. The steps below are a worked pattern for a contrast with a second inference and an error check. Select only the steps justified by the evidence you need.

These steps and the anti-spoiler audit apply to the independent practice case. Put the guided explanation on the learning path before it when prerequisites are missing. Keep the practice outcome hidden even in examples, navigation and captions. Use different inputs or a changed condition. A learner may leave practice to get help without typing a placeholder. Preserve the draft and treat an attempt that used help as assisted. If the host cannot track help, do not claim independence.

**Choose the steps that supply new evidence.** For an applied decision, one written answer can contain both a prediction and its reason. Treat it as the explanation too when it already gives the causal account. Show the outcome on submission and let the learner reveal the reasoning when ready. Keep the separate explanation step for a genuinely new inference. Use a closing error check only when a plausible mistake tests a different skill or boundary. A static page can offer optional elaboration. It cannot infer the quality of free text.

For a committed prediction use steps 1–3. Add step 4 only for a further inference and step 5 only for a distinct, plausible diagnostic.

Design each chapter subpage around one concrete phenomenon or decision case:

1. **Concrete scenario and neutral visual**: start with real numbers, a compact table, or a clear diagram rather than an abstract definition.
2. **Prediction commitment before observation**: ask the learner to commit to a prediction and brief reason (allowing "unsure, considering X vs Y" rather than forcing a blind guess) before inspecting the contrast result. Lock the contrast reveal until submission.
3. **Instant contrast reveal**: submitting unlocks the real outcome or counterexample immediately inside the page while keeping the learner's original prediction visible beside the actual outcome. Do not auto-reveal the final causal explanation.
4. **Short written explanation and Save**: prompt for a 1–2 sentence causal explanation and, when persistence is requested, save via `BookState.save(...)`, displaying explicit save confirmation only after the promise resolves (never claim "saved" without confirmed persistence).
5. **Flawed-artifact closing check**: on closing or mastery checks, embed a short table, diagram, or claim with 1–2 planted flaws for the learner to diagnose.

Compare the learner’s answer with an observable result, then explain the mechanism and show where the alternative inference breaks. If they are stuck, let them reopen the example or request a direct explanation. Leave any open-ended judgement to the tutor. Use the [dialogue rules](socratic-dialogue.md) to decide what the evidence supports.

## Multiple choice

Use plausible alternatives parallel in tone, specificity and length. Preserve natural phrasing and meaningful order. For interchangeable options apply the [rendering check](socratic-book-guide.md#pre-publish-audit-check-before-sharing-or-updating-the-book). The following stricter format applies only to a requested equal-length quiz with unordered alternatives.

For quizzes, each answer should be exactly the same number of words (and characters, if possible). Vary which position holds the correct answer across questions (shuffle option order in `./book/assets/book.js` at render time rather than relying on prompt instructions alone). Don't give the user any clues about the answer through formatting or order.
