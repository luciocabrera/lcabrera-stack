---
'@lcabrera/server': minor
---

`createTablePageReader` takes `ignoreAccents`: `true`, or the columns to do it for. A text filter then finds `María` for `maria`, as a `Table` that holds all its rows does. `createGroupDetailReads` and `toQueryFilters` take it too, and so does an `ilike` or `notIlike` filter of a descriptor. It is off by default and needs no extension. On a big table the search takes several times as long without an index on the text without accents, and a trigram index on the plain column does not serve it. The README has the index to add.
