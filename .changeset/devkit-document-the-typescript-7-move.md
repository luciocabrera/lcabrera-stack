---
'@lcabrera/devkit': patch
---

The README's install-hook section now gives the commands for moving a created tree to TypeScript 7. Editing the `build` catalog group makes `devkit doctor --check` report `pnpm-workspace.yaml` as modified. The section shows how to acknowledge that edit with `devkit doctor --accept` and a reason, says to do it after the install because an install can rewrite the same file, and notes that a later `sync` holds back the acknowledged file.
