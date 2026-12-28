---
'@lcabrera/ui': minor
---

A `Form` field with `disabled: true` looks disabled: its text, border and fill are muted, in both themes, for every field type. Before, only the mouse cursor told it apart, so nothing did on a touch screen. The chosen option of a disabled `radio` or `color` field keeps its dot. `TextInput`, `Textarea` and `Select` look the same when `disabled`, and `view` mode is unchanged. A theme sets the look with the color tokens `disabled`, `disabledText` and `textTertiary`.

A disabled `select` field no longer shows the shimmer of a loading one, and a disabled multi select no longer offers the buttons that take its values off, which still worked. The same goes for a `VirtualSelect` with `isDisabled`.
