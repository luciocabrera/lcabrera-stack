---
'@lcabrera/ui': minor
---

A grouped table draws a group key through its column's `cell` renderer, so a group row shows a key the way that column's cells show it, at every grouping level, on subtotal rows and inside the link to a group's rows. The renderer gets the key as `value` and the group row as `row`. The cell's tooltip and the visually hidden copy of a level repeated from the row above take the text inside what the renderer returned, read through each element's `children`, and fall back to the group's label when it holds none. A renderer that returns `undefined`, a key grouped by a period, and a column with no `cell` renderer keep the label as before.
