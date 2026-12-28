# Read the original requirements

Used independently by the PR owner before implementation and the PR verifier before judging the settled revision.

1. Read the current execution ticket, its native parent link and any decision or proof sources it cites. For a short standalone ticket, use the ticket and its cited originals. For a child, read the applicable parent material as well. A missing body link can be recovered from the native parent. If the two disagree or a required original is inaccessible, reconcile the source with the coordinator before treating the criteria as settled.
2. Use the original parent sections linked in the approved ticket when the links cover the applicable stories, shared constraints, dependencies and proof obligations. Check the recorded parent update against the live issue. These links guide retrieval. The original expected results and applicable decisions govern acceptance. Read the whole parent on a changed source, incomplete or unclear selection, shared risk, unsupported section format, or short spec. Follow applicable cross-issue sources in either route. An author summary cannot narrow the originals. Project review reads the whole agreed scope.
3. Read the applicable decision rules from reachable references in the ticket or assignment. Read each shared rule where its condition arises. Resolve a material difference against the agreed original and the coordinator's current authorization.

## Select sections before returning text

A local caller with GitHub CLI can read the ticket with `gh issue view "$ticket" --json url,body,parent`. For a parent section selection, supply the parent's recorded update time and exact links from the approved ticket. Use heading fragments that resolve unambiguously, or use the original issue directly. Pass each section link as its own argument.

```sh
gh issue view "$parent" --json url,updatedAt,body |
  node "<mmw-mode-dir>/scripts/select-spec.mjs" "$recorded_update" "$section_a" "$section_b"
```

Without a current selection, the caller may read the whole parent directly. The script also returns the entire current body if the update differs, a heading is missing or ambiguous, or selection does not reduce the body. Use native issue reads with the same fallback when the CLI or packaged script is unavailable. A failed source read leaves an evidence gap.
