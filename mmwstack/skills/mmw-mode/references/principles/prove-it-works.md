# Prove It Works

Verify every output by checking the real thing directly. Run the feature, read the actual value, and inspect the diff. After writing or updating an external record (PR metadata, issue body, labels, remote config, or database state), read back the saved state from the system of record instead of trusting command exit status alone. Before acting on a finding, check its exact claim against the current version of the real artifact, including the reachable path or state it depends on. Keep an unsettled claim unverified. Proxies (file mtimes, self-reports, cached output, "it compiles") do not count. When a check fails, suspect the observation method before the system.

Script the check when you can. A deterministic script that reruns the comparison beats a one-time look. Keep its output where the operator can see it, and commit it only when the trail must be auditable later.
