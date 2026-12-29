---
'@lcabrera/server': minor
---

For `23503`, `ForeignKeyViolationError` no longer says a record is missing when a delete is refused. Postgres reports a delete of a row that others still reference with the same code as an insert that names a missing row, so that code now has one message that is true of both. `toSerializableDbError` sends it to clients.

Breaking for callers:

- The `message` for `23503` changed from `A referenced record does not exist.` to `This change was refused to keep linked records consistent.` Code that compares the text has to use the new one, or check `code` instead.

The message for `23001` is unchanged, and so is `fields`. The README said `fields.constraint` tells a refused insert from a refused delete, which is wrong, and it no longer says so.
