---
'@lcabrera/server': minor
---

Adds `toRolesSchemaSql({ appRole, membersTable, schema })` at `@lcabrera/server/permissions/to-roles-schema-sql.util`. It returns the migration text for `permissions`, `roles`, `role_permissions` and `user_roles`: tenant-first composite keys and foreign keys, row-level security forced on the three tenant tables, `SELECT` only on `permissions` for the app role, the change-log triggers, and a `roles_log` view that reads the change log with the querying role's rights. `owner` is each tenant's one system role. A trigger refuses deleting it, changing its key, setting or clearing `is_system`, and giving it rows in `role_permissions`. Constraints refuse a second system role and a role key that is not snake_case. Its name and description may still change. Run it after `toAppRoleSql`, `toAuditLogTableSql` and `toAuditFunctionSql`.

Adds `seedTenantRoles({ roles, schema, tenantId, tx, owner })` at `@lcabrera/server/permissions/seed-tenant-roles.util`. It writes a tenant's `owner` role with no permission rows, then each starting role with its keys, and returns the sorted keys of the roles it created. A role the tenant already has is left untouched, so a second run changes nothing. It works in the transaction that creates a tenant and from the migrate step, for every tenant that exists. `permissions.types` adds `StartingRole` and `RoleLabel`.

The README now generates the four tables instead of listing their SQL, and documents the seed. After the first bootstrap, only `syncPermissions` adds or retires a permission key, never a migration.
