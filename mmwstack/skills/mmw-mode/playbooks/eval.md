### Eval

**You own the experiment design. Plan, blind, run, synthesize.**

**Non-negotiables for blinding:**

- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in any directory, file, or prompt the candidate sees.
- The candidate prompt looks like an organic user request. State the goal, not the meta.
- No chain-eliciting cues. Don't ask the candidate to list which skills, principles, or files they applied. Ask for design notes generally and grade chain-following from code shape, not self-report.
- Sanitize directory and slug names. Use project-shaped names a user might pick.
- Don't tell the candidate other candidates exist.
- The judge can know it's judging but sees outputs by sanitized label only, never by model name.
- Comparing two variants: one judge scores both sets in a single pass on one scale, blind to which set each came from.

**Steps:**

1. **Frame.** State what variant is under test and what behavior counts as success. Write the rubric (3-6 concrete criteria) for the judge only. Hold it back from candidates.
2. **Set up sanitized environments.** Start each candidate in a fresh context with only its own working directory and variant. Keep the coordinator's conversation and rubric out of that context. Plant any context an organic task would have: a project skeleton, the skills the candidate would naturally read.
3. **Author one organic prompt.** What a user would type. No leakage of what's being measured.
4. **Spawn two parallel candidates** on the configured runner seats per the [arena](../../arena/SKILL.md) skill's Phase B. Use the model and settings from the current host’s `arena runners` entry in `~/.agents/mmwstack-models.md` (or the supplied rule file). Each works in its own sanitized dir. Same prompt to each. When comparing models themselves, assign the model under test to each arm instead.
5. **Spawn one blinded judge** in a fresh context per [principle-fresh-eyes-beat-self-review](../references/principles/fresh-eyes-beat-self-review.md) and the [arena](../../arena/SKILL.md) skill's Phase C. Use the model and settings from the current host’s `arena cross-judge pool` entry in `~/.agents/mmwstack-models.md` (or the supplied rule file). Judge sees outputs by sanitized label and the rubric, never a model name.
6. **Verify the chain from transcripts, not self-report.** Read each candidate's execution record in the active workspace. If the record is unavailable, mark chain-following unverified for that candidate. Look at which files each candidate actually opened. Grade chain-following from the files it really read plus the shape of the code, never from the candidate's own claims.
7. **Read every candidate output yourself** end to end. Compare to the judge's verdict and apply [principle-explain-the-number](../references/principles/explain-the-number.md) before reporting scores or trial gaps. Disagreement means a model is biased or the rubric is ambiguous. Synthesize.

**Reply:** variant under test, rubric, per-candidate notes, judge's verdict, your synthesis, and a recommendation for whether to promote the variant.
