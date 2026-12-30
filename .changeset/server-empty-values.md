---
'@lcabrera/server': minor
---

`createTablePageReader` takes `emptyValues`, which puts rows with no value in the sorted column last, or first, in both directions: `{ others: 'last', columns: { publishedOn: 'first' } }`. An entry of a descriptor's `sort` takes the same as `nulls`. Later pages follow the same order.

Nothing changes for an existing app until it sets it. Before you do on a big table, know its cost: Postgres cannot use a plain index for a descending sort with empty values last, even on a `NOT NULL` column. On Postgres 18 with a million rows and an index on the sorted date, the first page newest first went from 0.04 ms to 16 ms, because it read the whole table. An index in that order, such as `CREATE INDEX ON app.posts ("publishedOn" DESC NULLS LAST)`, brought it to 0.07 ms.
