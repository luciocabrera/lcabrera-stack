---
'@lcabrera/server': minor
---

`@lcabrera/server/tenancy/*` returns the SQL that keeps tenants apart in one Postgres 18 database, for an app to paste into its migrations:

- `TENANT_ID_COLUMN_SQL`, a `tenant_id` column that defaults to the tenant of the transaction;
- `toRowSecuritySql`, which enables and forces row-level security with one policy for reads and writes;
- `toAppRoleSql`, a role without superuser or `BYPASSRLS` that may run no function in the schema until one is granted, with DML on the named tables only;
- `toLoginMembershipsSql` and `toLoginTemporaryPasswordsSql`, the two `SECURITY DEFINER` functions a login needs before it knows the tenant;
- `POSTGRES_VERSION_GUARD_SQL`, which stops a migration on a server older than 18.

The tenant comes from the setting `app.tenant_id`. On a pooled connection that had a tenant in an earlier transaction the setting reads back as `''`, so the column default and the policy read `''` as no tenant: a read then finds no rows and an insert is refused, where `''::uuid` would have thrown. Paste the text instead of calling the generators while migrating, because their output can change between versions and an applied migration must not.
