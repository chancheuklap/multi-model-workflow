# Name the Silent Failure

When a plausible failure can produce the same apparent success signal as the intended outcome, name that failure before coding or finalizing acceptance checks. Specify the observable state, external record, or broken-variant check that distinguishes that failure from success.

Happy-path checks (`200 OK`, exit code `0`, `status === "done"`, or a green mock) pass even when the real failure happens quietly. Silent failures concentrate in money or terminal-state transitions, crash recovery and retries, external contracts read by an installed base, security or permission defaults, and stale verification models that keep passing against changed code.

Replace an acceptance check that the named failure can pass. Report which misclassification the new evidence rules out. Other requirements still need their own proof.
