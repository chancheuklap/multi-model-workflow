# Spec review

Follow the reviewer contract in [SKILL.md](SKILL.md#reviewer-contract) for the complete draft.

## Compliance

Read the supplied `/to-spec` process and spec template. Judge the draft at its current stage. A draft-only request can have no work issue.

## Substance

- **Decision ownership.** Compare the original problem, evidence, discussion, decision records and approved prototypes with the draft. What did the author drop, narrow, or introduce? Distinguish an engineering choice made while drafting from a product choice only the operator can settle. Flag a rejected option or exclusion that reappears as promised behavior.
- **Agreement across sections.** Would the operator and the implementer reading the spec expect the same scope, limits and failure behavior? Trace each agreed outcome through the stories, implementation decisions and testing decisions. Identify any condition under which those sections imply different results.
- **Proof.** Could a test satisfy the written expectation while the user still experiences the reported problem? Call the Skill tool with "principle" and apply **Name the Silent Failure**. For example, a success message after a payment cannot establish that the recipient received the money.
