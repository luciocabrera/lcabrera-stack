---
'@lcabrera/ui': minor
---

`Table` takes `sortMode`. With `sortMode='single'`, the column picked last replaces the sort instead of becoming the next sort key, so the rows follow that column and only its header carries `aria-sort`. Clearing it leaves the table unsorted. The column menu, the column settings drawer and the table settings drawer all follow the mode; in the table settings drawer an added sort column replaces the listed one, and Sort by Column Order sorts by the first sortable column. The default, `'multiple'`, keeps the current behaviour. The type is `TableSortMode` in `@lcabrera/ui/components/Table/Table.types`.
