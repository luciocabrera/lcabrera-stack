---
'@lcabrera/server': minor
---

Adds the checks a request makes against what a person may do, under `@lcabrera/server/permissions/*`.

- `loadUserPermissions({ schema, tx, userId })` reads, in one statement, the keys a person's roles grant in the transaction's tenant and answers them as a sorted `ReadonlySet` that also carries `isOwner`. The owner holds every key that is not retired. A retired key is never answered. A wider key covers its own key for every action, so `update_notes` also answers `update_own_notes`. The read keeps to the tenant in `app.tenant_id` through a condition of its own as well as the policy, so a role that bypasses row-level security still sees one tenant, and with no tenant set it answers an empty set.
- `hasPermission({ key, permissions })` answers whether the set holds a key. A key outside the set's key union does not compile.
- `canGrant({ granter, isSystemRole, permissions })` answers whether the granter may add those keys to a role or give a role holding them. The granter must hold every key, and only an owner may grant the system role.
- `isLastOwner({ membersTable, schema, tx, userId })` locks the tenant's active owner rows with `SELECT … FOR UPDATE` and answers whether the person is the only active owner. Call it before taking away an owner role, disabling a membership or changing its status, in the same transaction, and two such changes that run at once leave one owner.
- `toOwnFilters({ action, permissions, resource, rule, userId })` answers no filter for the wider key, the filters of the resource's own rule for the own key, or `{ allowed: false }`. The filters go into a list and its count alike. A rule names the column that holds the person's user id, on the read's table or one of its joins, or a column and the values that mark a row as the person's. Nothing defaults to a column the caller did not name.

`permissions.types` adds `PermissionSet`, `OwnRule` and `OwnFilters`.
