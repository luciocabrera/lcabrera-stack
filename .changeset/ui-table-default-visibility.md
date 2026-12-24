---
'@lcabrera/ui': minor
---

`createTableRouteLoader` takes `defaultColumnVisibility`, an array of the column keys hidden when the request carries no saved visibility, for example `['id']`. The keys are checked against the row type, as `defaultSorting`'s are. A key naming a column that is not in `columns` is dropped. Any saved visibility overrides the default, including a saved choice to show a default-hidden column or to show every column. The loader returns the resolved set in `columnsState.columnVisibility`, so the server render and the first client render hide the same columns. Clear in the table settings drawer shows every column, and once accepted the default does not come back. Routes without the option behave as before.
