# Wayfinding on GitHub

Check the target with `gh repo view --json nameWithOwner`, especially in a fork. Use the intended repository for each operation. Create only missing workflow labels needed for the map and its tickets with `gh label create`.

- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, as in **Blocking** below).
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh issue create --blocked-by <n>,<n> ...` or `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`).
- **Downstream tickets**: `gh api --paginate repos/{owner}/{repo}/issues/<n>/dependencies/blocking --jq '.[] | [.repository_url, .number, .state]'` lists direct dependents. Repeat from each unseen dependent, including closed ones, to reach indirect dependents. Check each affected ticket's own `dependencies/blocked_by` for its other prerequisites.

## Frontier

Set `MAP` to the map number in the target repository. A failed map check stops selection. Check the map’s state, labels and access before continuing. List its eligible decision tickets in map order. Use the first unless the user names one. A missing dependency count or incomplete response cannot establish eligibility.

```sh
map="repos/{owner}/{repo}/issues/${MAP:?}"
gh api "$map" --jq '
  select(.state == "open" and any(.labels[]; .name == "mmw:map" or .name == "wayfinder:map"))
  | select(all(.labels[]; .name != "execution-paused")) | .number' | grep -Fxq "$MAP" &&
gh api --paginate "$map/sub_issues" --jq '
  .[] | select(.state == "open" and .assignees == [] and .issue_dependencies_summary.blocked_by == 0)
  | [.labels[].name] as $labels
  | select(([$labels[] | select(test("^wayfinder:(research|prototype|grilling|task)$"))] | length) == 1)
  | select(all($labels[]; test("^(mmw:|execution-paused$|needs-triage$|ready-for-(human|agent)$|wayfinder:map$)") | not))
  | "#\(.number) \(.title)"'
```

Recheck before claiming. Assign with `gh issue edit <n> --add-assignee @me` and verify the claim before starting work. A paused, blocked or claimed ticket remains open even when the frontier is empty.
