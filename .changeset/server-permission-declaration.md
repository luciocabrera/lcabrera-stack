---
'@lcabrera/server': minor
---

Adds `@lcabrera/server/permissions/*`, for permission keys declared in code. `definePermissions({ resource: actions })` makes one `action_resource` key per pair, keeps the resource and action beside each key, and types the keys so `PermissionOf<typeof PERMISSIONS>` is their union and a mistyped key does not compile. It throws a `RangeError` for a part that is not snake_case and for two pairs that make the same key.

`syncPermissions({ permissions, schema, tx })` writes the declaration to a `permissions` table in the migrate step. It inserts new keys, leaves current ones untouched, clears `retired_at` on a key that returns, sets `retired_at` on a key no longer declared, and returns the sorted keys it added, retired and updated. It acts as the `system` actor for the rest of the transaction. Without `tx` it opens its own transaction.

The README documents the SQL for `permissions`, `roles` (with `is_system`), `role_permissions` and `user_roles`: tenant-first composite keys and foreign keys, row-level security on the three tenant tables, the change-log triggers, the grants, and how each tenant gets its `owner` system role.
