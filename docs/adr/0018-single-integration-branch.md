# Integrate and release from main

[Issue #2026](https://github.com/chancheuklap/multi-model-workflow/issues/2026)

On 2026-12-28 the two branch tips had identical trees, no commits unique to dev and no open pull requests targeting it. A separate release merge repeated review and delivery work. Use main for the default branch, normal pull requests, check selection and installation. A project can still collect related work on a temporary project branch. Install the exact merged main commit in the consuming repository and verify the managed files and modes.

For a given clean revision, wait for the selected checks to finish before pushing. Starting the same checks in parallel with the push hook leaves neither invocation a completed result to reuse. Keep the hook and its independent selection. The full repo-checks suite can run three test files concurrently because each fixture creates its own repository and environment.
