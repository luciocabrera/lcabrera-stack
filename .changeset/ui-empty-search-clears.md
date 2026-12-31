---
'@lcabrera/ui': minor
---

An action of a table's `emptySearch` can say which columns' filters it removes, with `clears: ['createdAt']`. When your actions name every other filter that is on, the table leaves out "Clear other filters", so a search that finds nothing no longer shows two buttons that do the same. An action without `clears` changes nothing.
