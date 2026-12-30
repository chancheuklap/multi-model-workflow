# Query the ticket frontier

The coordinator uses the frontier to resolve unclear dependencies, rebuild state on pickup or run without integrated admission. Supply the exact authorized issue URLs, assignment types and bases from the grant and tickets. Read cross-repository prerequisites without granting authority to act on them.

Run `node "<mmw-mode-dir>/scripts/query-ticket-frontier.mjs" --github < request.json` for the read-only GitHub adapter. For facts collected with native tools, omit `--github` and supply the equivalent request below. If the command is unavailable, apply the completion rules using the smallest necessary issue, PR, Git and assignment facts.

## Request

- `tickets[issueUrl]` records `{kind, authorized, base?, repository?, reserved?}`. Use `kind: "code"`, `"read-only"` or `"human"`. Supply the assigned base for code and a repository only when it differs from the issue repository. Include known kinds and bases of prerequisites outside the grant with `authorized: false`.
- `facts[issueUrl]` records `{state, labels, blockers, pulls, result, readOnlyCompleted?, kind?, delivery?}`. Use issue states `OPEN` or `CLOSED`. Each of `blockers` and `pulls` carries `{items, complete}`. Set `complete` after checking every page. Blockers use full issue URLs. Pulls use `{url, state, base, head, mergeCommit?}` and states `OPEN`, `CLOSED` or `MERGED`. Include only forge-linked PRs or PRs with a confirmed ticket reference. For a project child, confirm a visible reference to the ticket and any ticket number encoded in the head branch. A standalone PR may use a matching `Refs` or `Closes` line.
- Set `result: true` when the issue contains a completed Result. Set `readOnlyCompleted: true` only after confirming a read-only Owner, Result and closure as completed. Supply `kind: "read-only"` in the facts when the source confirms that Owner and the prerequisite has no scope entry. Use `completions[issueUrl] = true` for a human or read-only outcome you explicitly confirmed against the recorded Result and prerequisite. Leave unconfirmed outcomes pending.
- `assignments[issueUrl]` records the observed native owner ID. `verification[prUrl]` records `{verdict, head, mergeCommit}` from the independent result and confirmed merge. Supply the exact structured landing Result as `facts[issueUrl].delivery` for a repair. Set `onBase[prUrl]` only when Git or the forge confirms whether that exact merge commit is on the assigned branch. Omit unknown facts. Issue and PR map keys match regardless of owner or repository capitalization.

Use `mode: "reconcile"` for discovery, pickup, changes to authorization or gaps. Use `mode: "known", ticket: "<issue URL>"` for one authorized ticket, or `mode: "event", event: {id, tickets, serial?, gap?}` to recalculate affected tickets and their dependents. Include affected issue URLs when PR, branch, proof or assignments change. Supply `serial` only with source-guaranteed per-ticket order. Use `stale` for additional issue URLs whose prior facts are invalid, including merges affected by a branch rewrite.

To reuse a disposable snapshot, write it with `--save <path>` and pass it back with `--previous <path>`. Rebuild on pickup or an event gap. Keep large fact inputs and response files outside model context where the host can select fields.

## Apply the result

Code completion requires an applicable verdict, the exact merge on the assigned branch, a recorded Result and issue closure. A `REPAIRED` landing must link the original FAIL or project review and a distinct owner resolution for the delivered head. A required deployment must succeed. A human or read-only blocker requires its recorded and confirmed Result. Leave dependents waiting while facts or outcomes are incomplete.

Take eligible rows back to the invoking workflow. Recover missing merge bookkeeping in its delivery path. The query grants neither a launch nor a write.
