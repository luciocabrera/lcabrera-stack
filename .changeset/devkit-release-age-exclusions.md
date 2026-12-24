---
'@lcabrera/devkit': patch
---

`doctor --check` no longer reports `pnpm-workspace.yaml` as modified when the only change is the exact-version entries pnpm appends to `minimumReleaseAgeExclude`, so a tree `create` makes on the day of a release passes `devkit:check`. An entry is read as yours when it names a package and one or more exact versions, `name@1.2.3` or the `name@1.2.3 || 1.2.4` form pnpm rewrites it to, for any package name. `sync` and `init --upgrade` write those entries back after the kit's own patterns. A name pattern you add, and a shipped pattern you change or remove, is still reported as an edit.

An acknowledgement recorded for `pnpm-workspace.yaml` while the file held such entries no longer matches. If they were the only edit the file is now `current`; otherwise accept it again with `devkit doctor --accept pnpm-workspace.yaml --reason "<why>"`.
