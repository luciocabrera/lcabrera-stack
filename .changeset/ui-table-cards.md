---
'@lcabrera/ui': minor
---

A static `Table` can show its rows as cards while it is narrow. Set
`compactLayout='cards'` with `layout='static'`, and each row becomes a card when
the table's own width is under 40rem. `compact` on a column puts its value on the
card's first line (`'title'`), on a line of its own with its label (`'field'`,
the default) or leaves it out (`'hidden'`). With `features={{ columnMenu: true }}`
a "Sort by" list and a direction button stand above the cards. A table without
`compactLayout` renders as before.

`TableLayout` now takes `layout`, `features` and `compactLayout`, as `Table` does.

The `table` texts have two new keys, `sortBy` and `sortDirection`. An application
that writes a complete `Translations` object fails its type check until it adds
them.
