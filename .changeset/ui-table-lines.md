---
'@lcabrera/ui': minor
---

`Table` takes two new props, both on by default in the static and the virtual layout. `isStriped={false}` leaves out the striped background of every second row. `hasColumnLines={false}` leaves out the line each body and header cell draws to the column beside it, the edge line of a pinned column included. With both off, a table shows the lines between its rows only. `TableLayout` takes the same two names in `metaState`, and a value there wins over the prop of a `Table`.

**Static tables now show the lines between their rows.** A table with `layout='static'` always had them in its styles, but a browser did not paint them. The line under the header, the line under a header band and the rule above a grand total show too. The virtual layout looks the same as before.

`isStriped` in a table's meta state now decides whether the rows are striped. Before, `false` there changed only the table's `data-striped` attribute. It is optional now: without a value, the prop decides, and then the default, which is on.

The Details tab of the table settings lists the column lines, with the new text `tableSettings.columnLines`.
