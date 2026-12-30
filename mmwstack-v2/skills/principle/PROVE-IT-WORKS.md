# Prove It Works

Prove claims against the real artifact or system state; proxies (file mtimes, self-reports, cached output, "it compiles") do not count. An "inconclusive" or wrong-surface check (such as unit tests alone for an integration or UI failure) is not a pass; flag it explicitly. After asynchronous or unconfirmed external mutations, read back the saved state from the system of record instead of trusting command exit status alone. Use confirmed results for routine writes unless the active workflow requires a readback. Before acting on a finding, check its exact claim against the current version of the real artifact, including the reachable path or state it depends on. Keep an unsettled claim unverified. When a check fails, confirm the version, entry point, inputs and observation method before attributing the failure.

For repeated or multi-item checks, apply [principle-build-the-lever](BUILD-THE-LEVER.md). Keep its output where the operator and reviewer can see it.
