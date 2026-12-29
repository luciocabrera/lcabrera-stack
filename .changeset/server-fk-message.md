---
'@lcabrera/server': patch
---

For `23503`, `ForeignKeyViolationError` no longer says a record is missing when a delete is refused. Postgres reports a delete of a row that others still reference with the same code as an insert that names a missing row, so that code now has one message that is true of both. `toSerializableDbError` returns it too.

If you compare the message, replace the old one:

- Old: `A referenced record does not exist.`
- New: `This change was refused to keep linked records consistent.`

`fields` is unchanged. The README said `fields.constraint` tells a refused insert from a refused delete, which is wrong, and it no longer says so.
