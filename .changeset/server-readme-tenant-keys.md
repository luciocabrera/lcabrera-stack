---
'@lcabrera/server': patch
---

The README covers three things it left out:

- How to write a foreign key between two tenant tables. Use `ON DELETE SET NULL (<column>)`: the plain form also clears `tenant_id`, so the delete fails, or leaves a row that belongs to no tenant. It also says when to choose `CASCADE` or `RESTRICT`, and which error each refusal raises.
- What `key` and `ignore` hold in `toAuditTriggerSql`. `key` is the whole primary key, with `tenant_id` first for a tenant table.
- The `LCABRERA_SERVER_RATE_LIMIT_NO_KEY` warning is expected in development with no proxy, and how to give those attempts a key of their own there.
