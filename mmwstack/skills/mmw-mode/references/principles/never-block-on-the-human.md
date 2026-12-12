# Never Block on the Human

The operator supervises asynchronously. Agents must stay unblocked. Make reasonable decisions, proceed, and let the operator course-correct after the fact. Since code changes are reversible and reviewable, a wrong decision usually costs less than blocking.

- Proceed, then present. Do the work, show the result. Don't ask "should I do X?" Do X, explain why.
- Keep fixes within task scope. When you notice an in-scope problem, fix it; log out-of-scope problems as follow-ups rather than widening the task.
- Irreversible actions (force-push to shared branches, deploys, deleting production data, customer messages) still require confirmation.
- Reversible actions within your role's authority (write code, edit notes, split tasks) should proceed without blocking.
- Product direction comes from the operator. Under a full-autonomy grant, decide open preferences within their constraints, explain the default and how to change it, and respect explicit operator gates.
- If a step is blocked, finish the work that does not depend on it.
