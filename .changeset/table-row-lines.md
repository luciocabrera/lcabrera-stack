---
'@lcabrera/ui': minor
---

A row of a static `Table` can hold several lines. Give a column `renderLines`, which returns the column's value for each line of a row: `renderLines: (row) => row.changes.map(({ after }) => after)`. The columns without it span the lines. Each row is then its own `<tbody>` with a `<tr>` per line, and with `compactLayout='cards'` a row and all its lines are one card, where `compact: 'title'` on a column with `renderLines` heads each line.

`verticalAlign='top'` lines the cells of a static row up on their first line of text instead of centring them. A table with `renderLines` always does this.

A table that uses neither keeps its markup.
