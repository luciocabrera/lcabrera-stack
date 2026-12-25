---
'@lcabrera/ui': minor
---

`RolesScreen` edits the permission keys of one role: a row per resource, a column per action and a tick box for each key in `permissions`, built as a `Form` around a static `Table`. It saves nothing itself. Its Save calls `onSave` with the keys added, the keys removed and every key the role holds after the edit, and stays disabled until the ticks differ from `roleKeys`. Row and column labels come from `resourceLabels` and `actionLabels`, a tick box is named from them by the new `rolesScreen.permission` translation or by `permissionLabels`, and every other text is a `rolesScreen` translation that `labels` can replace. A permission marked `isRetired`, and a key outside `grantableKeys`, is disabled with its reason shown under the box. A resource with no key for an action leaves an empty cell. `isSystemRole` ticks and disables every box and has no Save. It is exported from the root barrel and from `@lcabrera/ui/components/RolesScreen`.

A `Table` column takes `shouldFitLabel`. In the static layout a header label does not widen its column, so a label longer than the column's cells is cut with an ellipsis; with `shouldFitLabel` set, the column is at least as wide as its label. The virtual layout ignores it.

A disabled `Checkbox` is now filled with the `disabled` colour and drawn with the `disabledText` border, so it no longer looks like a box that can be ticked.
