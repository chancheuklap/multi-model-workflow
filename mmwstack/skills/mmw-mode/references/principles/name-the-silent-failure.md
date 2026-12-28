# Name the Silent Failure

When a plausible failure can produce the same apparent success signal as the intended outcome, name that failure before coding or finalizing acceptance checks. Specify the observable state, external record, or broken-variant check that goes red under that failure and green only when the agreed result occurs.

Happy-path checks (`200 OK`, exit code `0`, `status === "done"`, or a green mock) pass even when the real failure happens quietly. Silent failures concentrate in money or terminal-state transitions, crash recovery and retries, external contracts read by an installed base, security or permission defaults, and stale verification models that keep passing against changed code.

Reject acceptance criteria or tests that stop at the success signal when the named failure can produce it too.

Distinct from [principle-prove-it-works](prove-it-works.md), which demands checking the real artifact instead of proxies, and [principle-test-behavior-not-implementation](test-behavior-not-implementation.md), which targets observable user behavior. This principle names the deceptive failure that passes superficial checks.
