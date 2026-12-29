---
'@lcabrera/ui': minor
---

A table can have a search box above its rows. `Table`, `TableLayout` and `TableRouteView` take `quickFilters`, a list of `{ columnKey, placeholder }`. Each text column in it gets a box labelled with the column's name, in the table and as cards. The box sets a "contains" filter on that column when typing pauses, so the settings drawer and the address show it too. The column may be hidden, and it may have the filter options that a loader's `filterOptions` adds. A search is one step in the browser history however often its text changes, and it shows no "Table updated" message. The new translations are `table.quickFilters` and `table.rowCount`. An app that types its texts as the complete `Translations` has to add them.

A settings drawer that stays open now follows a filter changed outside it, for every column whose filter was not edited in the drawer.

A page of rows that arrives after the filter or the sort has changed is now dropped. Before, it could replace the new rows with old ones.

A change to a table made while the rows of an earlier change still load, such as a filter right after a sort, no longer drops the earlier one from the address.
