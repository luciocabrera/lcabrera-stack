---
'@lcabrera/ui': minor
---

`quickFilters` of `Table`, `TableLayout` and `TableRouteView` draws more than a search box. A text column with `static` filter options and a yes/no column get a list that filters on one value at once. A date column gets a from and a to date. A list shows several values set in the table settings as the first one and a count, such as "Confirmed +1", and any other filter it cannot hold by its summary.

A column of these kinds that was already in `quickFilters` drew nothing until now, and gets its control with this version.

A search box no longer brings back an old text when Back returns to a filter it had shown before.

The new translations are `table.dateFrom` and `table.dateTo`. An app that types its texts as the complete `Translations` has to add them.
