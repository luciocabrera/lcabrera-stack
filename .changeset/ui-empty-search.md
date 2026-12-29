---
'@lcabrera/ui': minor
---

A table whose search finds nothing names the search and offers "Clear search". `Table`, `TableLayout` and `TableRouteView` take `emptySearch`, with a `message` and a list of `actions` of your own, such as one that searches in more rows. With other filters on, "Clear other filters" stands beside it, and a table that is empty because of its filters alone offers "Clear filters". The message stays in place until the next answer arrives. The focus moves to the search box when the buttons go away, or to the table when it has no search box.

"Retry" now shows only after a load that failed. Before, it also showed under an empty result, where it loaded the same empty answer.

The new translations are `table.clearFilters`, `table.clearOtherFilters`, `table.clearSearch`, `table.emptyFilters`, `table.emptyFiltersHint`, `table.emptySearch` and `table.emptySearchHint`. An app that types its texts as the complete `Translations` has to add them.

The placeholder rows of a table with a primary key no longer share one React key while the table loads.
