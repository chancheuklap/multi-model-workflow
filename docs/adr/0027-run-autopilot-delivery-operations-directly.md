# Run Autopilot delivery operations directly

[Autopilot-full spec #2007](https://github.com/chancheuklap/multi-model-workflow/issues/2007) · [Execution ticket #2049](https://github.com/chancheuklap/multi-model-workflow/issues/2049)

[ADR 0026](0026-prepare-autopilot-actions.md) establishes separate native siblings for the owner and independent verifier. Its action planner still required the coordinator to reconstruct internal input, perform mechanical writes, and relay reviewer instructions. The third revision keeps the role split and supersedes that interface.

Role commands accept ticket and PR references. The owner prepares an isolated checkout and reads originals, then submits through the project's standard checks and Git hooks. The coordinator's receive operation records Handoff and reserves one fresh verifier against the ready head. The verifier opens the original requirements and a separate detached checkout, then publishes directly. The coordinator supplies the native verifier's publication receipt. A GitHub account shared by the roles is insufficient proof of authorship. The host retains task identity, actual starts, authorization, and writer-stop or release evidence.

Retain the mechanical records with the issue's Handoff and Result and the PR's publications. Keep the coordinator as the sole issuer of landing authority. Pin the PR head in the GitHub merge request, re-read the actual merge and require the prepared target and head in the merge parents. GitHub does not provide atomic target-tip matching on this endpoint. A mismatched or unconfirmed merge cannot advance dependencies. Resume confirmed work by reading records at their owners. A watch observation can return pending, so the coordinator can advance independent work without waiting for the commit's workflows. A confirmed deployment requirement still gates its dependents.

The normal entry points assume live GitHub and Git access. Native hosts own spawn, actual capacity and release. A missing capability goes through the host's existing recovery path. Co-locating roles in a fixture or handing a verifier an absolute path proves neither native identity nor enforced write isolation. The paired host trials cover those boundaries.

The independent verifier inspects the exact diff before authorizing repository code execution. The checks operation uses repo-checks replay and selected execution to return applicable evidence, fresh results and remaining gaps. The verifier retains judgment and publishes directly. The coordinator acts on the native verifier's publication and the landing receipt reports the verified merge, saved Result, issue closure and watch disposition.

The owner receipt binds the check record into the coordinator's receive command. Local record paths travel through the native handoff and stay out of public PR readiness records. The verifier accepts a portable bundle when one is available and resolves unavailable original evidence through fresh selection. A passing publication returns the coordinator's landing command. Both coordinator operations still require the actual native sender and the current operator grant.

## Restricted process observation

The Mac sandbox can deny the process start query with `EPERM` while allowing Git and the selected repository checks to run. [Execution ticket #2051](https://github.com/chancheuklap/multi-model-workflow/issues/2051) preserves the selected check runner in that environment. The runner records an unavailable start time as unknown. It retains another owner's logs, lock or counting slot unless the OS confirms the process is gone or a readable start time confirms PID reuse. A completed run or a normal release still cleans up its own markers. Native approvals and check outcomes remain authoritative.
