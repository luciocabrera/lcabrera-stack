---
governs:
  - server
  - ui
---

# ADR-166 — Support users, tenants, a change log and permissions without owning a table

**Status:** Accepted

**Date:** 2026-12-22

**Issue:** [#1820](https://github.com/luciocabrera/lcabrera-stack/issues/1820), parent [#1819](https://github.com/luciocabrera/lcabrera-stack/issues/1819)

**Relates to:** [ADR-038](ADR-038-public-package-topology-by-runtime.md), [ADR-051](ADR-051-with-transaction-and-tx-executor-option.md), [ADR-153](ADR-153-an-app-supplies-the-texts-and-the-package-ships-english.md), [ADR-157](ADR-157-keep-login-sessions-in-the-apps-table-and-let-the-database-clock-end-them.md)

## Context

`@lcabrera/server` has sessions, secret hashing, rate limits and
`withTransaction`, but nothing for several people with different rights, several
tenants in one database, or a record of who changed a row. An app that needs
those writes row-level security, triggers, transaction settings and permission
checks itself. That code is security-sensitive, and each copy needs its own
tests for the same races.

ADR-157 already settles that the package never owns or migrates a table. This
decision extends that rule to the tenant, change-log, login-log, password and
permission tables.

## Decision

**The package generates SQL and provides helpers. The app owns every table.**
Each generator takes the app's schema and table names and returns text, and
each helper takes the same names at call time. Postgres 18 or later is
required, for `uuidv7()`. The generated migration starts with a guard that stops
on an older server before it changes anything.

| Piece                                                                                                                                                      | Package               | Issue |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----- |
| Tenant isolation SQL: the tenant column, `ENABLE` and `FORCE ROW LEVEL SECURITY` with one policy, the app role, the two login functions, the version guard | `@lcabrera/server`    | #1821 |
| Change-log SQL: the trigger function, `auditTriggerSql` per table, the `audit_log` table                                                                   | `@lcabrera/server`    | #1822 |
| `setActor`, `withActor`, `withTenant`, `resolveTenant`                                                                                                     | `@lcabrera/server`    | #1823 |
| `scope` and `tenantId` on `createSession` and `findSession`; `endUserSessions` for one tenant                                                              | `@lcabrera/server`    | #1824 |
| `recordLoginEvent` and the delete of old login events                                                                                                      | `@lcabrera/server`    | #1825 |
| Temporary passwords: generate, store, check, count a wrong try, use up                                                                                     | `@lcabrera/server`    | #1826 |
| `definePermissions`, `PermissionOf`, `syncPermissions`                                                                                                     | `@lcabrera/server`    | #1827 |
| `loadUserPermissions`, `hasPermission`, `canGrant`, `isLastOwner`, the "own" filter condition                                                              | `@lcabrera/server`    | #1828 |
| Test helpers for tenant isolation and refused routes, from a test-only entry                                                                               | `@lcabrera/server`    | #1829 |
| The permissions context key, the middleware piece, `requirePermission`                                                                                     | `@lcabrera/ui/server` | #1830 |
| The roles editor                                                                                                                                           | `@lcabrera/ui`        | #1831 |

The app owns its tables and their migrations, its seed roles, the labels for
each permission in its own translations, which route requires which key, the
paths the route test treats as open, its tenant key, and how many days of login
events it keeps.

**Generated SQL is pasted into a migration, never called while migrating.** An
applied migration must stay the text that ran. A later package version may
generate different SQL, and a migration that called the generator would then
change under a database that already applied it. Pasting also keeps the package
free of a migration runner.

**The router-free pieces sit in `@lcabrera/server`.** That package has no
react-router dependency, and the database helpers, the permission checks and the
route test need none: the test helper takes a handler
`(request) => Promise<Response>` and a list of paths. The route check needs the
router context, `redirect` and `data`, so it sits in `@lcabrera/ui/server` beside
`cspNonceContext`. The middleware loads a session's permissions once per request
inside `withTenant`. It does not run for a URL that matches no route, so the
route's own `requirePermission` is the check that counts. The roles editor is a
client component in `@lcabrera/ui`: permissions, the role's keys, labels and the
save action come in as props, and it ships English only (ADR-153).

**Permissions are declared in code, and roles are rows.** A permission exists
because some code checks it, so the code is its source. `definePermissions`
turns `{ resource: actions }` into `action_resource` keys and a union type, so a
mistyped key does not compile. `syncPermissions` runs in the app's migrate step,
not at start, so two app versions never race it. It writes only what changed and
sets `retired_at` on a removed key. Nothing parses a key back, since a resource
may contain an underscore, so the `permissions` table keeps `resource` and
`action` as their own columns. A role is a choice each tenant's owner makes, so
roles and their grants are rows. A person's permissions are the union of their
roles' permissions, with no deny rules. The owner role holds every key,
including keys added later, without rows in `role_permissions`.

**A `usePermission` hook or `<Can>` component stays in each app** until a second
app needs one. The browser's copy of the keys only decides what to show, and the
server check does not depend on it. With one app there is no second shape to
test a shared one against.

**The design absorbs five Postgres traps:**

1. **`NULLIF` on a pooled connection.** Once a connection has had
   `app.tenant_id` set in an earlier transaction, `current_setting('app.tenant_id', true)`
   returns `''` rather than null, and `''::uuid` throws. The column default and
   the policy both read `NULLIF(current_setting('app.tenant_id', true), '')::uuid`,
   so with no tenant a read returns no rows. An insert by the app role is
   refused by the policy's `WITH CHECK` (`42501`) before the `NOT NULL`
   constraint is checked. Either way the insert fails cleanly.
2. **`FORCE` and the owner.** Row-level security does not apply to the table's
   owner unless the table has `FORCE ROW LEVEL SECURITY`, and it never applies to
   a superuser or a `BYPASSRLS` role. Every tenant table gets `FORCE`, so
   connecting as the owner by mistake does not lift the policy. The app connects
   as its own role, created `NOSUPERUSER NOBYPASSRLS`, with explicit grants on
   the tables it uses. The role that creates the two login functions must be a
   superuser or have `BYPASSRLS`. The functions run as that role, and under
   `FORCE` the policy applies to it too, so without one of those they find
   nothing.
3. **The default `EXECUTE` to `PUBLIC`.** A new function can be run by every
   role. The generated SQL revokes `EXECUTE` from `PUBLIC` before it grants
   anything, so the app role runs the two login functions and nothing else the
   owner owns.
4. **A definer function's `search_path`.** `login_memberships` and
   `login_temporary_passwords` are `SECURITY DEFINER`, because a login reads
   memberships before any tenant is set. Each carries
   `SET search_path = pg_catalog, <schema>, pg_temp`, because Postgres searches
   `pg_temp` first unless the path names it, and its body schema-qualifies every
   table. Each returns only the columns a login needs,
   for the id it is given.
5. **A transaction-local `set_config`.** `setActor`, `withActor` and
   `withTenant` call `set_config(…, true)`. A session-level setting would stay on
   the pooled connection and hand one request's tenant and actor to the next.
   After the transaction ends, by commit or rollback, the connection has neither.

The change-log trigger reads `app.actor_id` and `app.actor_kind` the same way.
A missing or empty actor is logged as kind `system`, and the write still
succeeds.

**Tests run against a real Postgres 18 or later**, gated by
`SERVER_TEST_DATABASE_URL` like the session tests. A mocked client accepts any
policy, so it cannot show that a second tenant's rows are invisible.

## Consequences

- An app adopting the pattern writes several migrations by hand from generated
  text. A fix in a later generator reaches an existing database only through a
  new migration the app writes.
- Every protected request costs a permission read, plus `set_config` calls in
  each transaction.
- The column names in the documented SQL are public API, as in ADR-157.
  Renaming one breaks every table made from it.
- Postgres 17 and older are refused.
- A route that forgets `requirePermission` is open. The middleware cannot catch
  it, and the route test helper catches it only for the paths the app lists.
- Host-based tenant lookup, a migration runner and a scheduler for deleting old
  rows are not provided.

## Alternatives considered

- **Fixed roles in code.** Rejected: every owner's set of roles differs, and a
  new role would need a release.
- **Permissions as rows.** Rejected: a permission that no code checks is a
  switch that does nothing.
- **A policy engine.** Rejected: a new dependency and a second language, to
  compute a union of roles with no deny rules.
- **Tables the package creates and migrates.** Rejected in ADR-157, for the same
  reasons.

## References

- [PostgreSQL: row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [PostgreSQL: writing `SECURITY DEFINER` functions safely](https://www.postgresql.org/docs/current/sql-createfunction.html#SQL-CREATEFUNCTION-SECURITY)
- [PostgreSQL: `set_config`](https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-SET)
