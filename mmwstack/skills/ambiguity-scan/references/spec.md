# Spec review

Follow the [Reviewer contract](../SKILL.md#reviewer-contract) for the complete draft.

## Compliance

Read [to-spec](../../to-spec/SKILL.md), including its process and both layers of the spec template. Apply the [formal verification spec requirements](../../mmw-mode/references/formal-verify-contract.md#planning-and-ticket-contract) when relevant. Judge the draft at its current stage. A draft-only request can have no work issue.

## Substance

- **Decision ownership.** Compare the original problem, evidence, discussion, decision records and approved prototypes with the draft. What did the author drop, narrow, or introduce? Distinguish an engineering choice made while drafting from a product choice only the operator can settle. Flag a rejected option or exclusion that reappears as promised behavior.
- **Agreement across sections.** Would the operator reading the brief and the implementer reading the full spec expect the same scope, limits and failure behavior? Trace each agreed outcome through the stories, implementation decisions and testing decisions. Identify any condition under which those sections imply different results.
- **Proof.** Could a test satisfy the written expectation while the user still experiences the reported problem? Apply [principle-name-the-silent-failure](../../mmw-mode/references/principles/name-the-silent-failure.md). For example, a success message after a payment cannot establish that the recipient received the money.
