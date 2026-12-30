---
'@lcabrera/ui': minor
---

A sum, average, minimum or maximum of a grouped `Table` is drawn as its column draws a value: through the column's `cell` renderer, with the column's `align`. The renderer gets the measure as `value`, a number on a `number` or `currency` column, and the group row as `row`; returning `undefined` keeps the plain value. A count stays a plain number. On a static table with `compactLayout='cards'`, measures of numbers now line up at the end of their column in the table view.
