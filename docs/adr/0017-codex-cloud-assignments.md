---
issue: https://github.com/chancheuklap/multi-model-workflow/issues/1984
---

# Use the task message for Codex Cloud role instructions

In the 2026-12-26 hosted trial, the coordinator and its child could both submit a task name, message, history choice, model and reasoning effort. Neither had a native agent type selector. The completed child accepted a follow-up. The service did not return the effective model and effort for the children.

Keep the assignment model in [ADR 0014](0014-separate-assignments-from-native-agents.md). In Codex Cloud, Codex Custom Instructions carry the operator’s complete Cloud guidance and request `mmw-mode` from the private `mmwstack-cloud` plugin's skill catalog. Each Cloud task opens its project and applies the project's rules. The Home Repo is a packaging input and the task workspace needs no Home Repo checkout.

The plugin carries the skill library and a self-contained Node 24 script generated at packaging. It compiles the approved role instructions, model choices and project access rules from the Home Repo and prepares a native launch message from those inputs and the caller's brief. Coordinators and nested callers use the same [Cloud dispatch procedure](../../mmwstack/skills/host-dispatch/references/codex-cloud.md). The task can execute the packaged script from a filesystem path or copy the exact script from skill resources into task scratch when the host supports it.

Separate [role instructions from permission enforcement](https://learn.chatgpt.com/docs/agent-configuration/subagents#approvals-and-sandbox-controls). The hosted trial did not establish independent write restrictions or capacity release on completion.

## Repository checks in Cloud environments

The setup task could read the engine, selectors and schema through the plugin skill resource interface. Requests for `templates/check`, `templates/pre-commit` and `templates/pre-push` failed even though all three files were in the ZIP. A filesystem extraction alone cannot confirm that a skill resource is available to the host.

Generate `scripts/templates.json` from the canonical templates in each Cloud package. Verify the engine using the scripts directory alone. The project supplies the entry files being checked. Keep the expected contents independent of that project. Task commands select the current plugin engine. Saving a plugin path or an installation-time copy as a project environment default would outlive its plugin version.

## Command-scoped checks and hooks

A hosted checkout kept executable entry files at mode 0700 and did not inherit the local Git hooks path. The operating user could execute the hooks. Requiring all three execute bits would grant extra access. The Cloud launcher verifies the canonical entries and execute access, then uses a conditional Git include for that checkout during one command. Other repositories and later shells keep their own Git configuration. A different configured hook path or existing active default hook requires review. Provider-side commits do not run these client hooks.

The launcher sets `MMW_CODEX_CLOUD=1` only for the command tree. Projects can opt into per-task resource policies using that explicit signal. Capacity decisions stay with the tool that knows the workload and its filesystem. Path names, CI flags and operating systems do not establish a Cloud context.

A setup shell exported installed tools that later command shells could not find. The environment editor reserved both PATH and BASH_ENV. Install command entry points on the existing search path and persist tool settings in the environment. For processes that lack those exports, the launcher can restore search directories and tool settings from an optional environment-owned [toolchain file](../../mmwstack/skills/repo-checks/references/checks.md#cloud-toolchain). Keep this file outside Git and load data only. Each launch keeps explicit caller settings and scopes changes to its children.

A bundled native library exceeded both the check deadline and a build deadline inside the check. Projects can opt individual checks into longer Cloud deadlines in `.agents/checks.cloud.json`. The engine passes the same deadline to the check so it can reserve time for steps after compilation. Separate this policy from local Check Config to keep installed engines compatible before rollout.
