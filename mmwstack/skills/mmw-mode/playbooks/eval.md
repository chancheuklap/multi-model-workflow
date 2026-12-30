### Eval

**You own the experiment design. Plan, blind, run, synthesize.** Scale the design to the change: skip full evals for mechanical fixes, and use only the controls that can change the merge decision.

**Non-negotiables for blinding:**

- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate`, or `arena` in any directory, file, or prompt the candidate sees.
- The candidate prompt looks like an organic user request. State the goal, not the meta. Leave out Arena design instructions, principle reminders and grading criteria.
- No chain-eliciting cues. Don't ask the candidate to list which skills, principles, or files they applied. Ask for design notes generally and grade chain-following from code shape, not self-report.
- Sanitize directory and slug names. Use project-shaped names a user might pick.
- Don't tell the candidate other candidates exist.
- The judge can know it's judging but sees outputs by sanitized label only, never by model name.
- Comparing two variants: one judge scores both sets in a single pass on one scale, blind to which set each output came from. For pairwise judging, swap A/B order across two passes (count order flips as ties) to cancel position bias, and check whether winners are simply longer (verbosity bias).

**Steps:**

1. **Frame and preregister.** Apply [principle-explain-the-number](../references/principles/explain-the-number.md) to the decision threshold and expected variation. Freeze the variants, tasks, grading checks, exclusion rule, and promote threshold before running. Pair the variant against an unmodified control arm on identical `(task, model)` cells. Add a negative-control task when the edit could over-trigger or bloat unrelated work. For multi-part edits, run an ablation (minimal subset or leave-one-out) so dead clauses do not ride along. Define deterministic behavioral checks first; write a 3-6 criterion rubric only for subjective dimensions a judge must score, and hold both back from candidates.
2. **Set up sanitized environments.** Prepare each candidate's isolated working directory and variant without starting candidates yet. Keep the coordinator's conversation and rubric out of that workspace. Plant any context an organic task would have: a project skeleton, the skills the candidate would naturally read.
3. **Author organic prompts.** Use what a user would type. No leakage of what's being measured. Pilot baseline once to rule out ceiling or floor effects before scaling up.
4. **Spawn parallel arms** in fresh contexts via [host-dispatch](../../host-dispatch/SKILL.md) with the `arena runners` role (seat 1 and seat 2). Each works in its own sanitized directory under step 3's organic prompt per `(task, model)` cell, with zero mention of evaluation, comparison, or another arm. Run `k >= 2` independent trials per cell when stochastic variance could flip the verdict (report spread or `pass^k`, and call gaps inside noise inconclusive). When comparing models themselves, assign the model under test to each arm instead.
5. **Grade deterministically first, then spawn one blinded judge** in a fresh context via [host-dispatch](../../host-dispatch/SKILL.md) with the `arena judge` role (skip the judge when deterministic checks decide the outcome). The judge sees outputs by sanitized label and the step 1 subjective rubric only, never model names or arm identities. Include [principle-read-before-you-conclude](../references/principles/read-before-you-conclude.md) in the judge's instructions, limited to the supplied evidence. Require scores grounded in observable output and flag unsupported claims.
6. **Verify manipulation adherence and zero contamination from transcripts, not self-report.** Read each candidate's execution record in the active workspace. If the record is unavailable, mark chain-following unverified for that candidate. Confirm treatment opened the variant and control never read sibling variants, git history, or other runs. Grade chain-following from the files really read plus output shape, never from the candidate's own claims. When dropouts or non-adherence occur, report intention-to-treat totals over all assigned runs before any per-protocol slice.
7. **Read every candidate output yourself** end to end. Compare with the judge's verdict when available. Apply [principle-explain-the-number](../references/principles/explain-the-number.md) before reporting scores or trial gaps. Check disagreements against the evidence and rubric before attributing them to bias or ambiguity. When output quality is human-read prose or judgment, include blinded baseline-vs-variant pairs so the operator can judge quality directly. Synthesize.

**Reply:** variant under test, checks and rubric, per-candidate notes, judge's verdict (if run), blinded pairs (when prose or judgment matters), your synthesis, and a recommendation for whether to promote, trim, or reject the variant.
