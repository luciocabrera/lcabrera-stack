---
'@lcabrera/ui': minor
---

`FilterIcon`, `LogOutIcon` and `SortClearIcon` are exported from the root entry and the `Icons` barrel, and each has its own subpath, `@lcabrera/ui/components/Icons/FilterIcon` and the same for the other two. Until now an app could not import them. The `Icons` barrel now exports every icon folder in the package except `IconBase`, the internal svg wrapper the icons are drawn with, which stays internal.
