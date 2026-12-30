# Fix Root Causes

When correcting a symptom, find where the fault originated. The root cause is the first code decision, configuration, environment condition, or state transition that violates the required behavior.

- Reproduce first. When several causes could produce the symptom, test predictions that distinguish them. If separate reproductions expose different faults, trace each one. When stuck, instrument and read the actual state until the first violated requirement is clear.
- Ask whether the state that triggered the symptom is legitimate. If it is, handle it where the code broke. If it should never exist, a check there hides the bug, so find what produced it. Guards, retries, swallowed errors, clamped values, and discarded state are the usual ways to hide a bug.
- Fix the pattern across all in-scope places with the same fault. As a delegate, report out-of-scope copies to the coordinator. As coordinator, file a follow-up when authorized.
- A guard or retry that limits ongoing harm without correcting the fault is mitigation. Record which failure remains possible. Propose continued monitoring when its result would change a follow-up decision.
- A failing check is a symptom too. Fix the implementation if it violates the requirement. If the check is wrong, correct it against the requirement. When the playbook freezes the baseline or harness, report the discrepancy and leave it intact. Never relax a valid check just to turn it green.
