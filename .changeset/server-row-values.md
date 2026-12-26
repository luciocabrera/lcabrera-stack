---
'@lcabrera/server': minor
---

`RowValues<TRow>` in `db/db.types` turns the type of a row you read into the type of the values you write: a nullable column becomes optional and takes `undefined` in place of `null`. The README now also states what `insertRow` and `updateRows` already did with `undefined`: they write NULL, while a key you leave out is not written.
