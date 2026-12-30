---
name: blast-radius
description: "Trace what a change could break beyond the diff and gather evidence for the facts that determine its safety. Use for 'blast radius', 'what could this break', or risky diffs."
---

# Blast radius

Find what a change breaks somewhere else, before it ships. Use for "blast radius of X", "what could this break", or reviewing a small diff you don't trust yet.

Listing the callers is not the job. The agent can grep those in a second. The job is the breakage grep won't show you.

## Don't trust your own writeup

A blast-radius writeup that sounds right is worthless. It reads as convincing whether or not it's true. Find the facts the change's safety depends on and show the evidence for each.

### How sure are you

For each fact the change's safety depends on, get it as far down this list as is cheap, and say where it stopped.

1. You said so. Worthless on its own.
2. You pointed at the line. A real `file:line`, or the library's own source.
3. You showed the bad case can't happen. You walked the failure step by step and it doesn't reach.
4. You ran it. A script or test that calls the real code and fails loud if you're wrong.
5. You reproduced it in the running app.

Step 4 is usually one small script that imports the same library the app ships and calls the exact function you're worried about.

## Steps

1. Read the specified change against its base. Before opening a PR, use the local diff, including any in-scope staged or working-tree changes. For an existing PR, use its diff and commits at the relevant revision. Trace what the added, changed and deleted symbols now do, including the part the diff doesn't spell out.
2. Find the facts that clear the material risks. Several risks can depend on a single fact, like "this call only drops already-dead cache entries and does nothing else". Follow distinct failure paths when different facts decide them.
3. Look where grep stops. Read the source of the library you call, and check its pinned version and any local patch. Work out when things run: microtasks, unmount and teardown, Solid versus React. Follow what a symbol search misses: the JSON an API returns, a DB column, a wire format, another language reading the same bytes, a feature flag, code three hops downstream, **version skew** (old and new versions running side by side), and **mid-migration rollback** safety.
4. Be honest about each risk. Give it a real chance of happening and a real cost if it does. Keep the risks you confirmed. List the ones you checked and cleared separately. Cite a real `file:line`, a search that finds nothing is still an answer, and never make up a caller or an API.
5. Reuse applicable evidence. Where runtime behavior still decides a material risk, run the smallest safe test or script that calls the real code. If the evidence cannot settle a fact, mark it `unproven` and name the missing observation. Keep any safety gate that requires that fact blocked.

## What to hand back

- **What it does.** What changed, including the part that isn't obvious.
- **Safety facts.** State each material fact, the evidence level reached and what it shows. Mark any unresolved fact `unproven`.
- **Risks.** Each names how it breaks, the `file:line`, how likely and how bad, and how to check. Paste the proof for the ones that matter.
- **Cleared.** What you checked and why it's fine.
- **Before you merge.** The cheapest test or repro that closes any remaining material evidence gap. Include the script and result if you ran one.

Apply [principle-self-explanatory](../mmw-mode/references/principles/self-explanatory.md), cite real code, and strip anything private before it goes anywhere public.

**Reply:** the writeup above, with evidence or an `unproven` disposition for each material safety fact.
