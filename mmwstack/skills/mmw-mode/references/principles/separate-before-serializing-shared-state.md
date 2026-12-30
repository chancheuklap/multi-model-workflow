# Separate Before Serializing Shared State

When concurrent actors might write the same file, branch, key, or object, first ask whether they need one shared object or are publishing independent facts. Give independent actors their own file, key, branch, or state directory and combine at read time or have one owner merge their outputs. Two workers writing their own field into one `state.json` is still shared mutation.

When one shared write target is a real invariant, enforce serialization in the program (a lock, a single writer, sequential phases, or compare-and-swap). A prompt telling writers to take turns cannot prevent a race.
