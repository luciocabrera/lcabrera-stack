---
'@lcabrera/ui': minor
---

The order set with `defaultSorting` in `createTableRouteLoader` gives way to the first column a reader picks.

- Before, a picked column was added behind the starting order and only broke its ties, so the rows often did not move. Now a pick on a header, in the column menu or in that column's settings gives a sort by that column alone, and in `sortMode='multiple'` the next picks are added behind it.
- A starting order with several columns gives way as a whole. When the reader picks one of its own columns, only that column turns its direction and the others stay.
- In the table settings, where the sorted columns are listed, the starting order stays when a column is changed or added.
- A sort in the URL is always the reader's own, also when it is the same as `defaultSorting`.
- Accepting the settings without changing the sort no longer writes the starting order into the URL.
- `metaState` from the loader has a new optional flag, `isDefaultSortingActive`.
- A table without `defaultSorting` is unchanged, and so is clearing the sort.

The docs of `maxWidth` now say that in a static table the sort sign can take its room from the label with any `maxWidth`.
