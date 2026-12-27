---
'@lcabrera/ui': minor
---

A static `Table` can show its rows as cards while it is narrow. Set
`compactLayout='cards'` with `layout='static'`, and each row becomes a card when
the table's own width is under 40rem, or under the `compactBelow` you set
(`'40rem'`, `'48rem'` or `'64rem'`). `compact` on a column puts its value on the
card's first line (`'title'`), on a line of its own with its label (`'field'`,
the default), on the card's whole width under the fields (`'full'`) or leaves it
out (`'hidden'`). A field with no value is left out of its card. With `features={{ columnMenu: true }}`
a "Sort by" list and a direction button stand above the cards. A table without
`compactLayout` renders as before.

`TableLayout` now takes `layout`, `features`, `compactLayout` and `compactBelow`, as `Table` does.

The `table` texts have two new keys, `sortBy`, a string, and
`sortDirection`, a function that takes the direction's text and returns the name
of the direction button: `(direction) => string`. An application
that writes a complete `Translations` object fails its type check until it adds
them.
