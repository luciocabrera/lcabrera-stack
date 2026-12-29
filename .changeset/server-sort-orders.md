---
'@lcabrera/server': minor
---

`createTablePageReader` takes `sortOrders`: per column, the codes in the order to sort them, or the name of a collation. A list can then follow the words a reader sees while its filter and its cursor keep the stored value, and `Á` can sort next to `A`. `reader.withSortOrders()` sets them for one request, for an order that depends on the language. The pages after the first one continue in the same order.

`selectRows` and `buildReadQuery` take the same as `order` on an entry of `sort`. The types are `SortOrder` and `RowsReadSort`. A sort without an order builds the SQL it built before.
