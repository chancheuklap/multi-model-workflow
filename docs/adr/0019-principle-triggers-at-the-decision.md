# Put principle triggers in the main chat and at the decision

[Issue #2028](https://github.com/chancheuklap/multi-model-workflow/issues/2028)

The main chat can miss an applicable rule if it has to open an index before seeing any trigger. Some conditions arise only during work. For example, a read-only comparison can turn into a performance measurement after the investigation starts.

Keep trigger conditions in the Principles section of mmw-mode. Coding delegates need those conditions without the coordinator's instructions, so retain their standalone index and check the entries against the mode. Both link to one copy of each full rule. When a workflow has a specific decision point, put the conditional link there as well.

This updates the discovery path in [ADR 0009](0009-two-tier-prompt-chain-and-retire-worker-and-show-me-your-work.md). The owner chose to keep the leaf references and assess the resulting work without requiring agents to report principle usage.
