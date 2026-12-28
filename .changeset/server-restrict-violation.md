---
'@lcabrera/server': patch
---

A delete or update that `ON DELETE RESTRICT` or `ON UPDATE RESTRICT` refuses now arrives as a `ForeignKeyViolationError`, like a refusal by a foreign key with no action. Postgres 18 reports the `RESTRICT` refusal as `23001` instead of `23503`, and it used to arrive as a plain `PersistenceError`.

- `fields.code` is still `23001`, so it tells the two refusals apart.
- A check for `PersistenceError`, or for `fields.code === '23001'`, still works: `ForeignKeyViolationError` extends `PersistenceError`.
- The message for `23001`, which `toSerializableDbError` also returns, was "The database rejected the operation." and is now the one every `ForeignKeyViolationError` has: "This change was refused to keep linked records consistent."
- Any other `23001` is translated the same way, such as the one the system role's triggers raise. A trigger's error has no `fields.constraint` unless the trigger sets one.
