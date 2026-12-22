---
'@lcabrera/ui': minor
---

`Table` takes `initialSorting`, a sort its own providers start with, typed against the row's keys. The matching header carries `aria-sort`, the column menu marks the direction, and the rows are sorted by it from the first render. It is read once, on mount: changing it later does not reset a sort the reader picked, clearing the sort returns the rows to the order they were given in, and `sortMode='single'` keeps its first key. A `Table` under `TableLayout` does not read it; the layout's `columnsState.sorting` is the sort.
