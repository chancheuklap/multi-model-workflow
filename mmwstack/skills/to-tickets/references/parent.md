# Select original requirements from a long spec

Select sections only if they cover the story, shared constraints, dependencies and proof at lower total cost. Replace the example anchors below and save the preview beside the temporary draft.

```sh
node "<mmw-mode-dir>/scripts/select-spec.mjs" --prepare-parent "$parent_url" user-stories testing-decisions 2> "$preview"
```

Check the generated `## Parent` links against the complete original. Give the reviewer the original and preview path. Inspect the exact preview for any doubtful boundaries. On command failure, stale selection or uncertain coverage, use the full parent link instead. When reading a published ticket, follow [original source retrieval](../../mmw-mode/references/original-requirements.md).
