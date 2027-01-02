---
name: to-spec
description: "Turn the current conversation into a spec and publish it to GitHub Issues: no interview, just synthesis of what you've already discussed."
disable-model-invocation: true
---

This skill takes the current conversation context and codebase understanding and produces a spec. Do NOT interview the user; just synthesize what you already know.

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Follow the repository’s glossary map when present. Use the project's domain glossary vocabulary throughout the spec, and respect any ADRs in the area you're touching.

2. Call the Skill tool with "principle" and use **Model the Domain** for the domain model. State the conditions and observable result for each behavior the spec settles. Name a particular public interface when the promise is about that interface. Otherwise the implementer chooses the test seam that demonstrates the result.

3. Draft the spec at `/tmp/mmw/spec/<repo>-<slug>.md` using the template below. Call the Skill tool with "technical-writing" for all prose (skip `writing-for-agents`).

4. Call the Skill tool with "ambiguity-scan" at the **Spec** stage with the complete draft, this skill’s authoring rules and the spec template. Use the report when settling the draft.

5. Publish the reviewed spec to GitHub Issues. Check the target with `gh repo view --json nameWithOwner`. Use `mmw:spec` as the only type, creating the label if missing. When converting the team’s `mmw:problem`, replace its type in place and keep the original report and evidence. Remove any queue label (`needs-triage`, `ready-for-human`, `ready-for-agent`). Preserve repository labels and any `execution-paused`. Link any source map or external report without converting it.

<spec-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Testing Decisions

A list of testing decisions that were made. Include:

- The conditions and expected result for each behavior under test
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)

Whenever a `verify-<app>` or `formal-verify-<area>` skill may need to be created or updated, flag the affected area for investigation and outline which behaviors or properties need coverage.

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature.

</spec-template>
