---
'@lcabrera/ui': minor
---

The `initialSorting` of a `Table` gives way to the first column a reader picks, by the same rules as `defaultSorting` of `createTableRouteLoader`.

What an existing app sees, on a `Table` with `initialSorting` in `sortMode='multiple'`, the default:

- The first column picked on a header, in the column menu or in that column's settings is the only sort, and the next picks are added behind it. Before, it was added behind `initialSorting` and only broke its ties, so the rows often did not move.
- An `initialSorting` with several columns gives way as a whole. When the reader picks one of its own columns, only that column turns its direction and the others stay.
- In the table settings, where the sorted columns are listed, the starting order stays when a column is changed or added.
- A test that picks a column and expects the initial one to stay sorted needs the new order.

The first render is the same as before: the header shows the starting order with its sign and `aria-sort`. A `Table` without `initialSorting`, `sortMode='single'` and clearing the sort do not change.

There is no setting to keep the old behaviour. To have no starting order at all, leave `initialSorting` out and pass the rows already in the order you want. No header then shows how they are ordered.
