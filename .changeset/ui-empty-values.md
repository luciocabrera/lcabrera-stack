---
'@lcabrera/ui': minor
---

A `Table` that has all its rows now sorts rows with no value (`null` or `undefined`) last in both directions. Before, a descending sort put them first.

What to check in an existing app: a table that is meant to open on the empty ones, such as drafts with no date, needs `emptyValues: 'first'` on that column, which puts them first in both directions. A test that reads the order of a descending sort may need the new order. Lists the server pages do not change: see `emptyValues` in `@lcabrera/server`.
