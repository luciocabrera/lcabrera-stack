---
'@lcabrera/ui': minor
---

A table with `quickFilters` gets a line under the bar. It says how many rows are shown and has a chip for each active filter the bar has no control for, one for a sort the reader chose, and "Clear filters". Pressing a chip removes that filter, or brings back the order the table started with. Above cards a × beside "Sort by" clears the sort.

`activeFilterChips` on `Table`, `TableLayout` and `TableRouteView` sets what the line names: `'hidden-in-bar'`, `'all'` or `'none'`. A table without `quickFilters` shows the line only when it is set.

Two dates in the bar whose first day is later than the last one are marked, and the empty table says why it is empty.

The new translations are `table.clearSort`, `table.datesReversed`, `table.moreFilters`, `table.shownRows`, `table.shownRowsShort` and `table.sortedBy`. An app that types its texts as the complete `Translations` has to add them.
