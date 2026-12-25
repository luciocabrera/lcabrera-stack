---
'@lcabrera/ui': minor
---

`FilterIcon`, `LogOutIcon` and `SortClearIcon` are exported from the root entry and the `Icons` barrel, and each has its own subpath, `@lcabrera/ui/components/Icons/FilterIcon` and the same for the other two. The three already drew the funnel in a grouped table's aggregate cells, the log-out button in `AppNavigation` and the clear-sort mark, but could not be imported. The `Icons` barrel now exports every icon folder in the package. `IconBase`, the svg wrapper every icon renders through, stays internal.
