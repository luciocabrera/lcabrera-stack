---
'@lcabrera/ui': minor
---

`TableGridRow<TData>` is exported from `./components/Table/Table.types`. It is the row a grouped grid renders: either a data row with no `tableGroup` field, or a `TableGroupRow` that carries none of the data row's fields. Checking `row.tableGroup === undefined` narrows it to the data arm. A grid that groups rows no longer has to declare the union itself.
