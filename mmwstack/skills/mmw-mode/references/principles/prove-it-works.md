# Prove It Works

Before acting on a finding or claiming success, check the actual result on the relevant version, path and system. A build, file timestamp, self-report or unit test alone cannot establish that an integration or UI works. Flag missing or inconclusive proof.

- For asynchronous writes or responses that leave saved fields unconfirmed, read those fields back from the system of record. Use confirmed results for routine writes unless the active workflow requires a readback.
- When a check fails, confirm the version, entry point, inputs and observation method before attributing the failure. Investigate a valid failure.
- For repeated checks, apply [principle-build-the-lever](build-the-lever.md). Keep the resulting evidence accessible to the reviewer and operator.
