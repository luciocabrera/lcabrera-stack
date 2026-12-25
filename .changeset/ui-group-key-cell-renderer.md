---
'@lcabrera/ui': minor
---

A grouped table draws a group key through its column's `cell` renderer, so a group row shows a key the way that column's cells show it, at every grouping level, on subtotal rows and inside the link to a group's rows. The renderer gets the key as `value` and the group row as `row`. A renderer that returns `undefined`, a key grouped by a period, and a column with no `cell` renderer keep the label as before.

`TableCellRenderer` takes an optional `toText`, called with the arguments `render` gets except `tone`, returning the string `render` shows. A group key cell's tooltip and the visually hidden copy of a level repeated from the row above take the first non-blank of: `toText`, the text inside what `render` returned (read through each element's `children`), the column's static filter option label, and the group's label. The built-in `badge`, `delta` and `text` renderers give a `toText`. The new `TableCellToTextArgs` type names its argument.
