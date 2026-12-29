---
'@lcabrera/ui': patch
---

A control in a `Table` that takes the keyboard focus is no longer hidden under a pinned column. The rows scroll sideways until it and its focus ring show, in the static and the virtual layout. Header and body cells of a pinned column carry `data-pin-side`, with `left` or `right`.
