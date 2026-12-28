---
'@lcabrera/server': patch
---

`ForeignKeyViolationError` no longer says a record is missing when a delete is refused. Postgres reports a delete of a row that others still reference with the same code, `23503`, as an insert that names a missing row, so the error now has one message that is true of both. `toSerializableDbError` returns it too.

If you compare the message, replace the old one:

- Old: `A referenced record does not exist.`
- New: `This change was refused to keep linked records consistent.`

`fields` is unchanged. `fields.constraint` names the foreign key that refused, and it is the same name whichever of the two failed. The README said it tells them apart, which is wrong. To know which one failed, use the statement you ran.
