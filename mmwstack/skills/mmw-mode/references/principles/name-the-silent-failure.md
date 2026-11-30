# Name the Silent Failure

Before coding or finalizing acceptance checks, name how getting the work wrong looks indistinguishable from success, and specify the exact observation that separates them.

Happy-path checks (`200 OK`, exit code `0`, `status === "done"`, or a green mock) pass even when the real failure happens quietly. Silent failures concentrate in money or terminal-state transitions, crash recovery and retries, external contracts read by an installed base, security or permission defaults, and stale verification models that keep passing against changed code.

- Name the specific silent failure mode before writing the implementation or test.
- Specify the observable state, external record, or broken-variant check that goes red under that failure and green only on true success.
- Reject acceptance criteria or tests that only assert a process completed without checking the state that proves it did not fail quietly.

Distinct from [principle-prove-it-works](prove-it-works.md), which demands checking the real artifact instead of proxies, and [principle-test-behavior-not-implementation](test-behavior-not-implementation.md), which targets observable user behavior. This principle names the deceptive failure that passes superficial checks.
