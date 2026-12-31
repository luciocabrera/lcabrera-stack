---
'@lcabrera/ui': minor
---

A reader can go back to the order a list opened in, the loader's `defaultSorting` or the `initialSorting` of a `Table`.

- On such a list the sort chip above the rows, and the button beside "Sort by" above cards, have a round arrow that brings that order back. After the reader clears the sort the chip says "Not sorted" and still goes back. A list without a starting order keeps the × that clears the sort.
- "Reset Sorting" and "Reset All Settings" in the table settings now go back to the starting order, after Accept. Before, they only undid what was not accepted yet, which Cancel does too. On a list without a starting order they work as before.
- After going back, the address has no `sorting` parameter, and the next column the reader picks replaces the starting order again.
- Choosing the direction a column is already sorted in, in the column menu or the column settings, now keeps the sort. "Clear Sorting" removes it.
- In a virtual table without a search box, removing the last chip or clearing the filters gives the focus to the settings button. Before, it went to a cell, which could move out of view with its row.

`createTableRouteLoader` returns the order as `metaState.startingSorting`. The new translations are `table.backToStartingSort` and `table.notSorted`. An app that types its texts as the complete `Translations` has to add them. `RestoreIcon` is new.
