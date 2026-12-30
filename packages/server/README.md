# `@lcabrera/server`

**Node-only** server primitives: a generic, injection-safe SQL builder for
reads and writes on Postgres, a column-filter contract that maps
straight into it, and the credential primitives — secret hashing, API tokens,
short-lived access tickets, a login check, login sessions, a login log and a rate
limiter — that every service ends up rewriting. An email sender comes with them.

No DOM, no React, no HTTP framework. It assumes Postgres and Node and nothing
else, and the TypeScript config enforces the boundary rather than trusting it: no
DOM lib is loaded, so a stray `window` or `document` reach-in fails typecheck in
CI.

## Install

```bash
npm install @lcabrera/server
```

`pg` and `zod` come along as regular dependencies. Requires Node 26 or later.

## Exports

Every helper is a separate subpath — no barrel — so you import the module you
need and tests mock that module rather than a barrel.

### SQL query builder — `@lcabrera/server/db/query-builder/*`

Pure and database-free: each builder takes a descriptor and returns
`{ text, values }`. Nothing here opens a connection, so the SQL is testable
without a database.

**`build-read-query.util` is the one entry point for a read.** `buildReadQuery`
takes a single descriptor — fields, filters, sort, `limit`/`offset` or a keyset
`cursor`, `distinct`, `count: true` for a total, or `aggregates`, `grouping` and
`keys` for a grouped read — and returns the query. A grouped descriptor returns
the keys and grouping masks its rows are decoded by as well; its `capabilities`
map comes from `get-column-grouping-capabilities.util`.

A read can reach further tables with `joins`, but only along a foreign key the
schema declares, and only in the many-to-one direction, so a join adds columns
to a row and never repeats one. Each join names the referencing columns on a
table the read already reaches, an `alias`, `inner` or `left`, and its own
`allowedColumns`. The base target's `allowedColumns` is then required too. The
target and the `ON` clause come from the `relations` map, which
`get-foreign-key-relations.util` reads from the catalogue. A joined column is
written `{ column, source: '<alias>' }`, is checked against that join's own
list, and comes back as `<alias>.<column>`. A keyset cursor's `uniqueColumn`
stays a base-target column.

A flat grouped read (`grouping: 'flat'`, no `columnAxis`) can also filter its
groups with `groupFilters`, which become `HAVING`: each entry names one of the
read's aggregate aliases, an operator and a parameterized value.

```ts
const page = buildReadQuery({
  allowedColumns: ['id', 'vendor_id', 'amount'],
  fields: ['id', 'amount', { column: 'name', source: 'vendor' }],
  joins: [
    {
      alias: 'vendor',
      allowedColumns: ['name', 'region'],
      foreignKey: ['vendor_id'],
      kind: 'left',
    },
  ],
  relations, // getForeignKeyRelations({ depth: 1, schema: 'catalog', table: 'items' })
  schema: 'catalog',
  sort: [{ column: 'id', direction: 'asc' }],
  table: 'items',
});

const busyRegions = buildReadQuery({
  aggregates: [{ fn: 'count' }, { column: 'amount', fn: 'sum' }],
  allowedColumns: ['region', 'amount'],
  capabilities,
  groupFilters: [{ aggregateAlias: 'sum_amount', operator: 'gt', value: 1000 }],
  grouping: 'flat',
  keys: ['region'],
  maxRows: 5000,
  schema: 'catalog',
  table: 'items',
});
```

```ts
import { buildReadQuery } from '@lcabrera/server/db/query-builder/build-read-query.util';

const { text, values } = buildReadQuery({
  aggregates: [{ fn: 'count' }, { column: 'amount', fn: 'sum' }],
  allowedColumns: ['region', 'status', 'amount'],
  capabilities,
  filters: [{ column: 'status', operator: 'eq', value: 'open' }],
  grouping: 'rollup',
  keys: ['region', 'status'],
  maxRows: 5000,
  schema: 'catalog',
  sort: [{ aggregateAlias: 'sum_amount', direction: 'desc' }],
  table: 'items',
});
```

| Import                       | Builds                                                                        |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `build-read-query.util`      | Every read: rows, a distinct projection, a count, or a grouped aggregate read |
| `build-insert-query.util`    | `INSERT … RETURNING`                                                          |
| `build-update-query.util`    | `UPDATE … RETURNING` — **refuses to build without a filter**                  |
| `build-delete-query.util`    | `DELETE … RETURNING` — **refuses to build without a filter**                  |
| `build-max-value-query.util` | `COALESCE(MAX(col), 0)`, for assigning the next id                            |
| `build-order-by-clause.util` | The `ORDER BY` fragment on its own                                            |
| `query-builder.types`        | Descriptors, `QueryFilter`, `ComparisonOperator`, `BuiltQuery`                |

`build-select-query.util`, `build-distinct-query.util`, `build-count-query.util`
and `group-query-builder/build-group-query.util` are deprecated. Each still
exports its builder and returns the same SQL as before. Move to `buildReadQuery`.

### Executing — `@lcabrera/server/db/*`

The one place the pure builders meet a connection. Every executor takes an
optional `tx` and translates driver rejections (see the two sections below).

| Import                           | What it does                                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `get-pool.util`                  | `getPool` / `closePool` — a lazily-initialised `pg.Pool` singleton that survives an idle-connection failure                    |
| `env.schema`                     | `readEnvConfig` — Zod-validated `DB_*` credentials plus optional pool tuning                                                   |
| `db.types`                       | `ExecutorOptions` (the optional `tx`), `TransactionClient`, `Actor`, `ActorKind` and `RowValues` (the values that write a row) |
| `select-rows.util`               | Builds a select descriptor and runs it; reads the relation map first when it joins and carries none                            |
| `get-foreign-key-relations.util` | The foreign keys a read with `joins` may follow, in one catalogue round trip                                                   |
| `insert-row.util`                | Builds an insert and runs it; defaults to `RETURNING *`                                                                        |
| `update-rows.util`               | Builds an update and runs it; defaults to `RETURNING *`                                                                        |
| `delete-rows.util`               | Builds a delete and runs it; defaults to `RETURNING *`                                                                         |
| `get-max-value.util`             | Returns the numeric `MAX(col)`, or 0 for an empty table                                                                        |
| `with-transaction.util`          | Runs a callback on one pooled connection in BEGIN/COMMIT/ROLLBACK, always releasing                                            |
| `run-in-transaction.util`        | The same, over a connection you opened yourself; opens and closes nothing                                                      |
| `with-tenant.util`               | `withTenant` — `withTransaction` with `app.tenant_id` set for that transaction only                                            |
| `with-actor.util`                | `withActor` — the same with `app.actor_id` and `app.actor_kind` set as well                                                    |
| `set-actor.util`                 | `setActor` — sets the tenant and the actor on a transaction you already hold                                                   |
| `to-day-text.util`               | `toDayText` — a `date` column as its day, `YYYY-MM-DD`, for a date input or a payload                                          |
| `resolve-tenant.util`            | `resolveTenant` — the id of the one tenant `TENANT_KEY` names, for a process that serves a single tenant                       |

### Typed errors — `@lcabrera/server/errors/*`

| Import                              | What it does                                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------- |
| `map-db-error.util`                 | SQLSTATE → a typed error; returns an already-translated one unchanged                       |
| `persistence.error`                 | `PersistenceError` — the base class and the fallback                                        |
| `unique-constraint-violation.error` | `23505`; `fields.constraint` names the index                                                |
| `foreign-key-violation.error`       | `23503` or, for `RESTRICT`, `23001`; `fields.constraint` does not tell the direction        |
| `query-canceled.error`              | `57014`; the statement was stopped, by `statement_timeout` or a cancel                      |
| `grouping-refused.error`            | A grouped read this package refused; a `QueryRefusedError` with grouping reasons            |
| `query-refused.error`               | The base of every refusal, thrown for a column or cursor the call named; not a driver error |
| `to-serializable-db-error.util`     | Anything thrown → `SerializableDbError`, plain data safe to put in a response               |
| `has-postgres-error-code.util`      | Narrows `unknown` to a pg rejection with any SQLSTATE you name                              |
| `login-queue-full.error`            | `LoginQueueFullError`: too many login checks are waiting; answer "try again later"          |
| `errors.types`                      | `PgErrorFields` — the `code`/`column`/`constraint` a translated error carries               |

### Column filters — `@lcabrera/server/filters/*`

The contract a table filter UI speaks, and the mappers that translate it into
`QueryFilter[]`. Table-agnostic — any table's filter state maps through
`toQueryFilters`.

| Import                         | What it does                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `filters.types`                | `ColumnFilter` and its members, re-exported from `@lcabrera/api`, `ColumnFilterMapper` and `IgnoreAccents` |
| `to-query-filters.util`        | Dispatches a `Record<column, ColumnFilter>` to the per-type mappers                                        |
| `to-date-query-filters.util`   | Date filter → `gte`/`lt` bounds on the starts of calendar days                                             |
| `to-number-query-filters.util` | Number/currency filter → comparison operators                                                              |
| `to-text-query-filters.util`   | Text filter → `ilike`/`notIlike` patterns and `eq`/`neq`                                                   |
| `to-select-query-filters.util` | Select/multi-select → `in`/`eq`/`neq`                                                                      |

### Request sort — `@lcabrera/server/sort/*`

The same boundary for sorting: the `{ columnKey, direction }` shape a paginated
request carries, and the mapper into the `QuerySort[]` the builders consume.

| Import                    | What it does                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `sort.types`              | `ColumnSort` — the request-sort shape                                                                |
| `resolve-query-sort.util` | Request sort, or a fallback when it is empty → non-empty `QuerySort[]`; refuses to yield no ORDER BY |

### Table pages — `@lcabrera/server/table-page/*`

One table declared once, and the reads and request handlers bound to it. The
handlers take a Web `Request` and return a `Response`, so they need no
framework.

| Import                           | What it does                                                                                                                                                                                                                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create-table-page-reader.util`  | Schema, table, columns and primary key in → `selectPage`, `resolvePageRead` and the rest, a `pageLoader` and a grid `source`; every limit has a default, `inTransaction({ tx })` binds them all to a caller's transaction, and `withSortOrders()` sets how columns sort for one request |
| `create-table-page-loader.util`  | A reader's `resolvePageRead` and `selectPage` → `({ request }) => Promise<Response>` with the page; in a transaction, use `reader.inTransaction({ tx }).pageLoader({ request })`                                                                                                        |
| `parse-table-page-params.util`   | `limit`/`skip`/`cursor`/`filter`/`sort` search params → the params, or a refusal of the `filter`                                                                                                                                                                                        |
| `create-row-delete-action.util`  | `({ request }) => Promise<Response>` that deletes the row a `{ intent: 'delete', id }` form names                                                                                                                                                                                       |
| `create-table-loader-reads.util` | The first page's read for a table, from its sort, filters and grouping                                                                                                                                                                                                                  |
| `create-group-detail-reads.util` | The reads for a page that opens one group's rows                                                                                                                                                                                                                                        |
| `to-integer-row-id.util`         | A form value → a positive safe integer, or `undefined`                                                                                                                                                                                                                                  |
| `to-refused-table-page.util`     | The empty page that carries a refusal message instead of rows                                                                                                                                                                                                                           |
| `to-keyset-cursor.util`          | A client cursor → `QueryCursor` when it matches the sort and ends on a unique column, else offset                                                                                                                                                                                       |
| `table-page.types`               | `TablePage`, `TablePageRead`, `TablePageTarget` and the other shapes the factories share                                                                                                                                                                                                |

### Credentials — `@lcabrera/server/crypto/*`, `/tokens/*`, `/tickets/*`

| Import                                | What it does                                                                                       |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `crypto/hash-secret.util`             | scrypt hash of any secret, `<saltHex>:<hashHex>`, fresh salt per call                              |
| `crypto/is-secret-hash-valid.util`    | Constant-time compare; returns `false` on a malformed hash, never throws                           |
| `crypto/is-login-secret-valid.util`   | The same comparison for a login: asynchronous, equal work for an unknown user, and a bounded queue |
| `tokens/generate-api-token.util`      | Mints `{ tokenId, secret, plaintext }` with an optional prefix                                     |
| `tokens/parse-api-token.util`         | Splits a plaintext back into `{ tokenId, secret }`; `undefined` if malformed                       |
| `tickets/sign-access-ticket.util`     | Mints `<expiresAt>.<hmac>` over `[subject, expiresAt]`                                             |
| `tickets/is-access-ticket-valid.util` | Re-derives the HMAC for the subject actually requested; boolean, never throws                      |

### Rate limits — `@lcabrera/server/rate-limit/*`

| Import                     | What it does                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `combine-rate-limits.util` | Asks several limiters in order as one, with one `giveBack` for all of them                   |
| `create-rate-limiter.util` | Counts attempts per key in a sliding window and refuses the ones over the limit              |
| `get-client-address.util`  | Reads the visitor's address from `X-Forwarded-For`, counting your own proxies from the right |
| `rate-limit.types`         | `RateLimitStore` and the other shapes a store of your own needs, and `RateLimiter`           |

### Sessions — `@lcabrera/server/sessions/*`

Logins the server can end, in a table of your own. Each function takes `schema`,
`table` and an optional `tx`, except `startLoginSession`, which opens its own
transaction.

| Import                         | What it does                                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `create-session.util`          | `userId` and `lifetimeSeconds`, and an optional `scope` and `tenantId` → `{ token, expiresAt }`; stores only the hash of the token |
| `find-session.util`            | `token` → `{ userId, expiresAt, scope, tenantId }`, or `undefined` when it is missing, malformed, unknown or expired               |
| `end-session.util`             | Ends the session of one `token`; ending it twice is fine                                                                           |
| `end-user-sessions.util`       | Ends every session of one `userId`, such as after a changed password, or only those in one `tenantId`                              |
| `delete-expired-sessions.util` | Removes the rows of sessions that have ended by themselves                                                                         |
| `start-login-session.util`     | A whole login: the limits, the check, the lock and the session → `started`, `refused`, `busy` or `limited`                         |
| `sessions.types`               | `LoginUser`, `SessionTable`, `SessionUserId` and `SessionToken`, for a wrapper of your own                                         |

### Login log — `@lcabrera/server/login-events/*`

Who signed in, who failed and who logged out, in a table of your own. Each function
takes `schema`, `table` and an optional `tx`.

| Import                         | What it does                                                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `record-login-event.util`      | `outcome`, and an optional `userId`, `email`, `address`, `userAgent` and `tenantId` → one row, timed by the database |
| `delete-old-login-events.util` | Removes the rows older than `days`, 90 by default, by the database clock → how many it removed                       |
| `login-events.constants`       | `LOGIN_OUTCOMES`, every outcome in the order of the table's `CHECK`, and `LOGIN_EVENT_RETENTION_DAYS`                |
| `login-events.types`           | `LoginEventTable`, `LoginOutcome` and `LoginEventUserId`, for a wrapper of your own                                  |

### Tenant isolation — `@lcabrera/server/tenancy/*`

SQL text for your migrations, for tables that hold the rows of several tenants. Nothing
here opens a connection. Requires Postgres 18 or later.

| Import                                  | What it does                                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `tenancy.constants`                     | `TENANT_ID_COLUMN_SQL`, the column definition; `POSTGRES_VERSION_GUARD_SQL`; `CURRENT_TENANT_SQL`       |
| `to-row-security-sql.util`              | `{ schema, table }` → `ENABLE` and `FORCE ROW LEVEL SECURITY` and the one policy for reads and writes   |
| `to-app-role-sql.util`                  | The role the app connects as: no superuser, no `BYPASSRLS`, DML on the tables you name and nothing else |
| `to-login-memberships-sql.util`         | `login_memberships(user_id)`: one person's active and invited memberships, across tenants               |
| `to-login-temporary-passwords-sql.util` | `login_temporary_passwords(user_id)`: one person's temporary passwords that can still be used           |
| `tenancy.types`                         | `TenantTable` and `LoginFunctionTarget`, for a wrapper of your own                                      |

### Temporary passwords — `@lcabrera/server/temporary-passwords/*`

A password an owner hands to a person, which works once and expires, in a table of your
own. The writes take `schema`, `table` and an optional `tx`.

| Import                                  | What it does                                                                                              |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `generate-temporary-password.util`      | Two random words and four random digits, such as `amber-tundra-4821`; the words and digits are options    |
| `create-temporary-password.util`        | `userId` and `purpose` → `{ id, expiresAt, password }`; stores only the hash, 48 hours by default         |
| `find-temporary-password.util`          | `userId` and `password` → `{ match, candidates }`, from the person's 3 newest rows that can still be used |
| `count-temporary-password-failure.util` | Counts one wrong try in one statement that stops at 5 → the new count, or `undefined`                     |
| `consume-temporary-password.util`       | Uses the password up in one statement → `true` only for the call that used it                             |
| `temporary-passwords.types`             | `TemporaryPasswordTable`, `TemporaryPasswordPurpose` and the id types, for a wrapper of your own          |

### Change log — `@lcabrera/server/audit/*`

SQL text for your migrations, for tables whose changes you need to answer for: who
changed which row, when, and from what to what. `readAuditLog` then reads the log a page
of entries at a time, and `readAuditSaves` a page of saves. Requires Postgres 18 or later.

| Import                        | What it does                                                                                                                                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `to-audit-log-table-sql.util` | `{ schema, role }` → the `audit_log` table, its tenant policy, and `SELECT` for the role                                                                                                              |
| `to-audit-function-sql.util`  | `{ schema }` → `audit_row()`, the one trigger function every audited table shares                                                                                                                     |
| `to-audit-trigger-sql.util`   | `{ schema, table, key, ignore, redact }` → the two triggers that put one table in the log                                                                                                             |
| `read-audit-log.util`         | `{ schema, filters, before, limit, redact, tx }` → `{ entries, nextCursor }`, newest first, inside the current tenant                                                                                 |
| `read-audit-saves.util`       | `{ schema, filters, before, limit, order, tableOrder, verbs, maxEntries, redact, withTotals, tx }` → `{ saves, nextCursor }`: everything one transaction wrote is one save, never split between pages |
| `is-audit-saves-cursor.util`  | `{ text }` → whether a text, such as one from the page's address, is a cursor of `readAuditSaves`                                                                                                     |
| `plan-audit-revert.util`      | `{ schema, tables, tx }` and an `entryId` or a `transactionId` → the steps that undo it, or why it cannot be undone; writes nothing                                                                   |
| `audit.types`                 | The filters, entries and changes of the reader, and the steps and refusals of an undo                                                                                                                 |

### Permissions — `@lcabrera/server/permissions/*`

Permission keys declared in code, the call that writes them to the table a role
grants from, the SQL for the roles tables, the call that gives a tenant its roles, and
the checks a request makes against what a person holds.

| Import                       | What it does                                                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `define-permissions.util`    | `{ resource: actions }` → one `{ key, resource, action }` per pair, with the keys as a union type                                                                         |
| `sync-permissions.util`      | `{ permissions, schema, tx }` → inserts new keys, retires the ones no longer declared, writes no other                                                                    |
| `to-roles-schema-sql.util`   | `{ appRole, membersTable, schema }` → the four tables, their policies, grants and change-log triggers, the system role guard and `roles_log`                              |
| `seed-tenant-roles.util`     | `{ roles, schema, tenantId, tx }` → a tenant's `owner` system role and starting roles, writing none it already has                                                        |
| `load-user-permissions.util` | `{ membersTable, schema, tx, userId }` → the keys a person holds in the transaction's tenant, as a set that also says whether they are its owner                          |
| `has-permission.util`        | `{ key, permissions }` → whether the set holds the key                                                                                                                    |
| `can-grant.util`             | `{ granter, isSystemRole, permissions }` → whether the granter may add a key to a role or give a role to a person                                                         |
| `can-act-on.util`            | `{ granter, membersTable, schema, tx, userId }` → whether the granter may act on that member: an owner always, anyone else only on someone who holds no more than they do |
| `is-last-owner.util`         | `{ membersTable, schema, tx, userId }` → whether the person is the tenant's last active owner, with the owner rows locked                                                 |
| `to-own-filters.util`        | `{ action, permissions, resource, rule, userId }` → the filters that keep a read to the person's own rows, or `{ allowed: false }`                                        |
| `permissions.types`          | `PermissionOf`, the key union of a declaration, beside `Permission`, `PermissionDeclaration`, `PermissionSet`, `OwnRule` and `StartingRole`                               |

### Test helpers — `@lcabrera/server/test-helpers/*`

For your own tests, never for a request. Each helper checks everything it was asked to
and then throws one `Error` that lists every failure, so it works under any test runner
and imports none.

| Import                         | What it does                                                                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `assert-tenant-isolation.util` | Creates a second tenant and checks, as the app role, that the first tenant reads, changes and deletes none of its rows; rolls everything back afterwards |
| `assert-routes-refused.util`   | Sends each path through a request handler as a person who holds no permission, and expects `403` from every path that is not named as open               |

### Email — `@lcabrera/server/email/*`

One message at a time through the HTTP API of [Resend](https://resend.com), with
`fetch` and no SDK. Nothing here reads the environment or opens a connection until
you call it.

| Import                   | What it does                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `read-email-config.util` | `{ env }` → a ready config, or the list of what is missing or malformed; never throws                          |
| `sendEmail.service`      | Sends one message → `sent`, `retry`, `blocked` or `refused`, with a reason and a text that is safe to log      |
| `to-email-html.util`     | Plain text → an HTML page with inline styles; only addresses of the origin you name become links               |
| `escape-html.util`       | Makes `&`, `<`, `>`, `"` and `'` harmless in HTML text and in a quoted attribute, for a layout of your own     |
| `email.types`            | `EmailSetup`, `EmailResult`, `EmailFailureReason`, `EmailTheme` and `SendEmailArgs`, for a wrapper of your own |

### Backups — `@lcabrera/server/backup/*`

Dated backups of a Postgres database and any folders beside it, and a restore
that asks first and saves the current state before it overwrites anything. The
same steps run as the `lcabrera-backup` command.

| Import                                 | What it does                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `createBackup.service`                 | Dumps the database, checks the dump is whole, copies the folders, then prunes; answers the name  |
| `restoreBackup.service`                | Asks for the confirmation word, saves the current state, restores the folders, then the database |
| `listBackups.service`                  | The finished backups in the directory, oldest first                                              |
| `pruneBackups.service`                 | Removes the backups the retention no longer keeps, oldest first; answers their names             |
| `createNodeBackupDependencies.service` | The disk, `child_process`, the process environment and the clock, for the four above             |
| `backup.types`                         | `BackupOptions` and the dependency shapes, for fakes of your own                                 |
| `incomplete-dump.error`                | Thrown for a dump that does not end with pg_dump's completion line                               |
| `backup-not-found.error`               | Thrown by a restore for a name that is not a finished backup                                     |
| `process-failed.error`                 | Thrown when `pg_dump`, `psql` or a hook command exits with an error                              |

## Usage

### Read a page of rows

Callers declare _what_ they want and never restate _how_ it runs.

```ts
import { selectRows } from '@lcabrera/server/db/select-rows.util';

type Order = { readonly id: number; readonly country: string };

const orders = await selectRows<Order>({
  fields: ['id', 'country'],
  filters: [{ column: 'country', operator: 'eq', value: 'NL' }],
  limit: 50,
  offset: 0,
  schema: 'sales',
  sort: [{ column: 'id', direction: 'asc' }],
  table: 'orders',
});
```

Identifiers are syntax-checked and quoted, and every value becomes a `$n`
parameter — there is no code path that concatenates a value into SQL.

One thing worth knowing before you type the row: `TRow` is an **unchecked**
contract with the table, because `pg` does not validate it. Postgres `numeric`
columns arrive as **strings**, so type them `string` and coerce at the caller.

### Serve a grid from a table by name

```ts
import { createTablePageReader } from '@lcabrera/server/table-page/create-table-page-reader.util';

export const orders = createTablePageReader<Order, 'id'>({
  pagePath: '/orders/page',
  primaryKey: 'id',
  target: {
    allowedColumns: ['id', 'country', 'placed_on', 'total'],
    schema: 'sales',
    table: 'orders',
  },
});
```

`orders.pageLoader` is the `loader` of the resource route at `pagePath`, and
`orders.source` is the setting `@lcabrera/ui`'s `createTableRouteLoader` takes;
that package's README shows the route and the view. `allowedColumns` is the
whole surface a request can reach — the query builder rejects a filter, sort or
cursor naming any other column before a statement is built.

### A `date` column in a table is a day

The rows, groups, minimums and maximums that a table-page reader returns carry a
`date` column as its text, such as `2026-03-05`, on every page. `formatDate` and a
`date` column of `Table` write that text as the same day in every time zone. A
row type names such a column `string`. `timestamp` and `timestamptz` columns stay
a `Date`, or its ISO text in JSON. A key grouped by a period stays one too, since
it is the start of a month or a year, and its `label` names the period.

A read of your own keeps the driver's `Date` unless you ask for the text:

```ts
import { DAY_TEXT_TYPES } from '@lcabrera/server/db/db.constants';
import { selectRows } from '@lcabrera/server/db/select-rows.util';

type Holiday = { readonly day: string; readonly id: number };

export const readHolidays = async () =>
  selectRows<Holiday>({
    fields: ['id', 'day'],
    schema: 'app',
    table: 'holidays',
    types: DAY_TEXT_TYPES,
  });
```

`selectGroupedRows` takes `types` too. The values a column axis spreads into
columns stay a `Date`.

### Show a `date` column in a date input

The driver reads a `date` column as a `Date` at midnight in the zone of the
server process. A date input accepts only `YYYY-MM-DD`, so it stays empty when it
gets that `Date`, and `toISOString()` gives the day before on a server ahead of
UTC. Turn the column into its day on the server, before the row leaves it:

```ts
import { toDayText } from '@lcabrera/server/db/to-day-text.util';

type StoredBooking = {
  readonly cancelled_on: Date | null;
  readonly id: number;
  readonly starts_on: Date;
};

export const toBookingFormValues = (booking: StoredBooking) => ({
  cancelled_on: toDayText(booking.cancelled_on),
  id: booking.id,
  starts_on: toDayText(booking.starts_on),
});
```

An empty column becomes an empty text. Call it in the process that ran the
query: a browser in another zone reads another day from the same `Date`. A
`timestamptz` column is a moment, not a day, so `toISOString()` is right there. A
`timestamp` column has no zone and is read in the server's zone too, so
`toISOString()` shifts it as it does a day.

### Filter a date column by calendar day

A date filter selects whole days, on the page, the count and the grouped read
alike. Its value is a day, `YYYY-MM-DD`, and each operator becomes bounds on the
start of a day:

| Operator     | Rows                                                                 |
| ------------ | -------------------------------------------------------------------- |
| `equals`     | from the start of the day, up to the start of the next               |
| `after`      | from the start of the next day                                       |
| `onOrAfter`  | from the start of the day                                            |
| `before`     | before the start of the day                                          |
| `onOrBefore` | before the start of the next day                                     |
| `between`    | from the start of `value`, up to the start of the day after `value2` |

On a `timestamptz` column a day starts at midnight in the session's time zone.
Name a zone per column in `timeZones` to start it at midnight there, whatever the
session's:

```ts
type Placement = {
  readonly id: number;
  readonly placed_at: string;
  readonly placed_on: string;
};

export const placements = createTablePageReader<Placement, 'id'>({
  primaryKey: 'id',
  target: {
    allowedColumns: ['id', 'placed_at', 'placed_on'],
    schema: 'sales',
    table: 'orders',
  },
  timeZones: { placed_at: 'Europe/Madrid' },
});
```

- **A wrong key or zone throws when the reader is created.** The keys are typed
  as the columns of the row type, so a misspelled one fails to compile. At run
  time, a key outside `target.allowedColumns` or a zone the JavaScript runtime
  does not know throws a `RangeError` naming the column and the zone, before any
  query runs. A column you filter on but leave out of the row type cannot take a
  zone, so add it to the row type.
- **Only zone names are accepted**, such as `UTC`, `Asia/Tokyo` or `Etc/GMT-1`:
  a numeric offset such as `+01:00` throws at creation, because Postgres reads
  its sign as UTC+1 in a timestamp and as UTC−1 in `AT TIME ZONE`.
- **The zone also has to be one Postgres knows.** It reaches Postgres inside
  the bound's parameter. A name the runtime accepts
  and the server's time zone data lacks, such as a zone newer than that data,
  fails the read with Postgres's error.
- **A `date` column keeps its rows**: every operator selects what it selected as a
  plain comparison, with or without a zone.
- **A `timestamp` column without a time zone ignores the zone**: its days start
  at midnight of the stored clock time.
- **A page that opens one group's rows** builds its filters with
  `createGroupDetailReads`. Pass it the same `timeZones`, or its days start in the
  session's zone. It throws for an offset or a zone the runtime does not know, but it is not
  given the table's columns, so it cannot check the keys. Pass the reader's own
  map rather than a second copy.
- **A value that does not begin with a real date**, such as `today`, is compared
  as it is: `after` becomes `>`, `onOrBefore` `<=`, `equals` both `>=` and `<=`.

### Group a date column by period in its zone

A grouped read that gives a key a period, such as `periods: { placed_at: 'day' }`,
groups by the start of that period. On a `timestamptz` column a period starts at
midnight in UTC. Name the column in the reader's `timeZones`, as above, and it
starts at midnight in that zone, so each group holds the rows a date filter on
the same day selects:

- **The truncation runs in the zone.** The zone reaches Postgres as a bound
  parameter of `date_trunc`, never as SQL text.
- **The label is the period in the zone.** Under `Europe/Madrid`, the day group
  that starts at `2026-12-25T23:00:00Z` is headed `2026-12-26`.
- **Opening a group reads its period in the zone**, from its start up to the
  next period's midnight there. A day an hour short or long across a
  daylight-saving change keeps all of its rows and none of the next day's.
  Those bounds come from the reader; pass `createGroupDetailReads` the same map
  so its date filters count the same days.
- **A `date` or `timestamp` column ignores the zone**, and a column left out of
  `timeZones` groups in UTC, as it did before.
- **A grouped descriptor takes the map too**, as `timeZones` keyed like
  `periods`, for `buildReadQuery` and `selectGroupedRows`. Neither checks it, so
  pass zone names the reader has accepted: an offset such as `+01:00` reads with
  the opposite sign in `date_trunc`.

### Change a filter before it reaches the query

A column can store its values in one form while people type them in many, for
example a phone number kept as digits only. Give the page reader a function for
such a column in `filterMappers`. It gets the filter the reader set and answers
the one to use:

```ts
import type { ColumnFilterMapper } from '@lcabrera/server/filters/filters.types';

type Contact = {
  readonly id: number;
  readonly name: string;
  readonly phone: string;
};

const toDigits: ColumnFilterMapper = (filter) => {
  if (filter.type !== 'text') return filter;

  const digits = filter.value.replaceAll(/\D/gu, '');

  return digits === '' ? filter : { ...filter, value: digits };
};

export const contacts = createTablePageReader<Contact, 'id'>({
  filterMappers: { phone: toDigits },
  pagePath: '/contacts/page',
  primaryKey: 'id',
  target: {
    allowedColumns: ['id', 'name', 'phone'],
    schema: 'app',
    table: 'contacts',
  },
});
```

- **It applies to every read that takes the table's filters**: the first page and
  the pages after it, the count and the groups. The address and the filter the
  table shows keep what was typed.
- **Answer `undefined` to drop the filter**, and the read is the one without it.
  An empty text drops it too. In the example a text with no digit in it is kept as
  it was typed, so it finds nothing instead of every row.
- **A key outside `target.allowedColumns` throws** a `RangeError` at creation.
- **`selectPage` called by your own code** takes finished query filters, which are
  not mapped. `toQueryFilters` takes the same `filterMappers`.
- **A page that opens one group's rows** needs the same map: pass it to
  `createGroupDetailReads`. The value of the group itself is not mapped.

### Find a text with or without its accents

A text filter ignores upper and lower case but not accents, so `maria` does not
find `María`. Set `ignoreAccents` and it does, and `maría` finds `Maria` too:

```ts
type Person = {
  readonly city: string;
  readonly id: number;
  readonly name: string;
};

export const people = createTablePageReader<Person, 'id'>({
  ignoreAccents: true,
  pagePath: '/people/page',
  primaryKey: 'id',
  target: {
    allowedColumns: ['city', 'id', 'name'],
    schema: 'app',
    table: 'people',
  },
});
```

`true` is for every column. Name the columns to do it for some, as in
`ignoreAccents: ['name']`.

- **It is what a `Table` that holds all its rows does by itself.** Set it here too
  when an app has both kinds of list, so they find the same rows.
- **"Contains", "starts with", "ends with" and "does not contain" ignore accents.**
  "Equals" and "does not equal" compare the exact text.
- **It needs no extension**, but the database has to be UTF-8, as `normalize`
  requires.
- **It is off unless you set it, because of its cost on a big table.** Postgres
  works out the text without accents for every row it reads, which takes several
  times as long as the plain search. A list of a few thousand rows does not
  notice. A trigram index on the plain column does not serve this search.
- **On a big table, add a trigram index on the same expression.** Only the index
  needs an extension, `pg_trgm`:

  ```sql
  CREATE EXTENSION IF NOT EXISTS pg_trgm;
  CREATE INDEX ON app.people USING gin (
    (regexp_replace(normalize("name", NFD), '[\u0300-\u036f]', '', 'g')) gin_trgm_ops
  );
  ```

- **Without that extension, store the text without accents** in a column that
  Postgres keeps up to date:

  ```sql
  ALTER TABLE app.people ADD COLUMN name_plain text GENERATED ALWAYS AS (
    regexp_replace(normalize("name", NFD), '[\u0300-\u036f]', '', 'g')
  ) STORED;
  ```

  Bind the search to `name_plain`, leave it out of `ignoreAccents`, and take the
  accents off what is typed with `stripAccents` of
  `@lcabrera/utils/strings/strip-accents.util` in `filterMappers`.

- **"ø", "ß" and "ł" are letters of their own**, not a letter with an accent, so
  `lodz` does not find `Łódź`.
- **A page that opens one group's rows** needs the same value: pass it to
  `createGroupDetailReads`. `toQueryFilters` takes it too.
- **In a descriptor**, a filter with `ilike` or `notIlike` takes
  `ignoreAccents: true`.

### Put empty values last

A row with no value in the sorted column comes last when ascending and first when
descending, as Postgres does. `emptyValues` places those rows the same way in
both directions:

```ts
type Post = {
  readonly id: number;
  readonly publishedOn: null | string;
  readonly title: null | string;
};

export const posts = createTablePageReader<Post, 'id'>({
  emptyValues: { columns: { publishedOn: 'first' }, others: 'last' },
  pagePath: '/posts/page',
  primaryKey: 'id',
  target: {
    allowedColumns: ['id', 'publishedOn', 'title'],
    schema: 'app',
    table: 'posts',
  },
});
```

`others` is for every column that `columns` does not name. Here the drafts, which
have no date yet, come first, and an empty title comes last.

- **It is off unless you set it, because of its cost on a big table.** Postgres
  cannot use a plain index for a descending sort with empty values last, not even
  on a `NOT NULL` column. It then reads the whole table for every page. An
  ascending sort with them last keeps using the plain index.
- **Add an index in that order** for a column people sort from high to low in a
  big table. Keep the plain index for the ascending sort:

  ```sql
  CREATE INDEX ON app.posts ("publishedOn" DESC NULLS LAST);
  ```

  For a column that is `first`, the ascending sort is the one that needs an index:
  `("publishedOn" ASC NULLS FIRST)`.

- **On a big table, leave a `NOT NULL` column out.** It has no empty values, so
  placing them only costs the index. Name the columns that can be empty in
  `columns` and set no `others`. The primary key is always left out, and
  naming it in `columns` throws.
- **Empty is NULL.** An empty text sorts as a text.
- **The order of groups** in a grouped read does not change.
- **In a descriptor**, an entry of `sort` takes the same as `nulls: 'last'`.

### Sort a column by something other than its stored value

A column can hold a code where the reader sees a word, and a list sorted by it
should follow the words. A database can also sort `Á` after `Z`. Tell the page
reader how to order such a column with `sortOrders`. The filter keeps the stored
value, and the browser sends the same sort and the same cursor as before.

```ts
type Ticket = {
  readonly id: number;
  readonly status: 'blocked' | 'done' | 'open';
  readonly title: string;
};

export const tickets = createTablePageReader<Ticket, 'id'>({
  pagePath: '/tickets/page',
  primaryKey: 'id',
  sortOrders: {
    status: { codes: ['open', 'blocked', 'done'] },
    title: { collation: 'en-x-icu' },
  },
  target: {
    allowedColumns: ['id', 'status', 'title'],
    schema: 'app',
    table: 'tickets',
  },
});
```

When the order depends on the language of the reader, set it per request.
`withSortOrders` returns the same reader with those orders over its own, and it
runs no query. Sort the codes by your own words, and use it on the first page and
on the pages after it, or the list changes its order halfway:

```ts
type RouteArgs = { readonly request: Request };

type FirstPageArgs = Parameters<typeof tickets.source.fetchPage>[0] & RouteArgs;

const ticketsFor = (request: Request) => {
  const { language, words } = readLanguage(request); // ← your own
  const codes = Object.entries(words)
    .toSorted(([, one], [, other]) => one.localeCompare(other, language))
    .map(([code]) => code);

  return tickets.withSortOrders({
    status: { codes },
    title: { collation: `${language}-x-icu` },
  });
};

export const pageLoader = async ({ request }: RouteArgs) =>
  ticketsFor(request).pageLoader({ request });

export const source = {
  ...tickets.source,
  fetchPage: async ({ request, ...page }: FirstPageArgs) =>
    ticketsFor(request).source.fetchPage(page),
};
```

Inside a transaction, call `withSortOrders(…).inTransaction({ tx })`.

- **A code that is not in the list comes after the listed ones, and NULL after
  those.** An empty text is a code like any other, not NULL. Unlisted codes sort
  as equal, so the next sorted column decides between them. Descending turns the
  order around, and NULL comes first.
- **The codes reach Postgres as a parameter.** They are compared with the text of
  the column, so an enum, a number or a boolean works too: write `'3'`, `'true'`.
- **A collation is for a text column**, and has to exist in the database. `SELECT
  collname FROM pg_collation` lists them; `en-x-icu` and the like come with a
  Postgres that has ICU. A wrong name throws when the reader is made, and a
  name the database lacks fails the read.
- **The primary key cannot take one**, because it tells apart the rows that sort
  the same.
- **A plain index on the column does not help a computed order.** Postgres sorts
  every row that passes the filter, which matters on a long list. For a fixed
  collation, an index on the column with that same collation does help.
- **Groups keep the order of the stored value.** Only rows take a sort order.

A read you build yourself takes the same thing as `order` on an entry of `sort`,
in `selectRows` and `buildReadQuery`. A `distinct` read refuses it.

### Serve a tenant's rows from a table under row-level security

`reader.inTransaction({ tx })` returns the reader's functions bound to `tx`, and
each of them runs every query it issues on it: the rows and the count, the
grouping capabilities, the grouped page, the truncations a group token needs,
and the delete. Bind the `tx` of a `withTenant` transaction and a table with
`FORCE ROW LEVEL SECURITY` answers with that tenant's rows. The functions the
reader returns directly still run on the pool.

```ts
import { withTenant } from '@lcabrera/server/db/with-tenant.util';
import { createRowDeleteAction } from '@lcabrera/server/table-page/create-row-delete-action.util';
import { toIntegerRowId } from '@lcabrera/server/table-page/to-integer-row-id.util';

type RouteArgs = { readonly request: Request };

type FirstPageArgs = Parameters<typeof orders.source.fetchPage>[0] & RouteArgs;

export const pageLoader = async ({ request }: RouteArgs) =>
  withTenant({
    run: (tx) => orders.inTransaction({ tx }).pageLoader({ request }),
    tenantId: await readTenantId(request), // ← your own: the request's tenant
  });

export const tenantSource = {
  ...orders.source,
  fetchPage: async ({ request, ...page }: FirstPageArgs) =>
    withTenant({
      run: (tx) => orders.inTransaction({ tx }).source.fetchPage(page),
      tenantId: await readTenantId(request),
    }),
};

export const deleteAction = async ({ request }: RouteArgs) =>
  withTenant({
    run: (tx) =>
      createRowDeleteAction({
        deleteRow: orders.inTransaction({ tx }).deleteRow,
        parseId: toIntegerRowId,
      })({ request }),
    tenantId: await readTenantId(request),
  });
```

- **Bind once per request.** The reader is built once, and the tenant is known
  only per request, so the transaction is the caller's to open and commit. The
  bound functions keep the signatures of the unbound ones, so anything built
  over a reader takes them as they are.
- **Wrap the source's `fetchPage`, not the route loader.** `@lcabrera/ui`'s
  `createTableRouteLoader` returns the first page as a promise it does not
  await, so a transaction around the whole loader commits before that read
  runs. The loader hands `fetchPage` the request, which is where the tenant
  comes from.
- **A view as the target must be created `WITH (security_invoker = true)`.**
  Without it, the view reads its tables with its owner's rights and under its
  owner's policies, not the app role's, and an owner that bypasses row-level
  security returns every tenant's rows.
- **The unbound reader, called inside the transaction, runs outside it**, on
  another connection with no tenant, and under forced security it sees no rows.
  Nothing reports it.
- **One client runs one query at a time.** Bound, the reader reads the rows and
  then the count, where on the pool it reads them side by side.
- **A grouped read sets `statement_timeout` for the rest of the transaction**,
  and it answers a failed read with an error page rather than a throw. After
  one, the transaction is aborted: a later statement in it fails, and `COMMIT`
  rolls it back.

### Take column names from a request

When a column name comes from outside, list what is allowed. `allowedColumns` is
opt-in precisely so it is a decision you make rather than a default you inherit:
omit it when every column is developer-hardcoded, pass it the moment one is not.

```ts
const rows = await selectRows<Order>({
  allowedColumns: ['id', 'country', 'total'],
  fields: requestedFields, // ← from the query string
  schema: 'sales',
  table: 'orders',
});
```

An identifier outside the list throws a `QueryRefusedError` with reason
`column-not-allowed` before any SQL is built, so a caller can tell a refused
request from a database failure without reading the message.

### Sort a page by what the request asked for

A paginated request carries `{ columnKey, direction }` rules; `selectRows` wants
`{ column, direction }`. `resolveQuerySort` renames them and substitutes your
endpoint's default when the request sorted by nothing.

```ts
import { resolveQuerySort } from '@lcabrera/server/sort/resolve-query-sort.util';

const DEFAULT_SORT = [{ columnKey: 'id', direction: 'asc' }] as const;

const rows = await selectRows<Order>({
  allowedColumns: ['id', 'country', 'total'],
  fields: ['id', 'country'],
  limit: 50,
  offset: 0,
  schema: 'sales',
  sort: resolveQuerySort({ fallback: DEFAULT_SORT, sorting }), // ← sorting: from the request
  table: 'orders',
});
```

The result is never empty, and that is the reason to use it rather than a
two-line rename. A paginated read with no ORDER BY leaves row order unspecified,
so pages repeat and skip rows whenever the planner changes its mind between
requests — a bug that reads as data corruption and only shows up under load. An
empty `fallback` throws here instead of reaching the database.

### Write or clear a nullable column

`insertRow` and `updateRows` write a value of `undefined` as SQL `NULL`. A key you
leave out is not written: an update keeps the column as it is, and an insert uses
the column's default. `RowValues` turns the type of a row you read into the type of
the values you write, with `undefined` in place of `null`:

```ts
import type { RowValues } from '@lcabrera/server/db/db.types';

import { updateRows } from '@lcabrera/server/db/update-rows.util';

type OrderRow = {
  readonly id: number;
  readonly note: null | string;
  readonly status: string;
};

export const clearNote = async (id: number) => {
  const values: RowValues<Pick<OrderRow, 'note'>> = { note: undefined };

  return updateRows<OrderRow>({
    filters: [{ column: 'id', operator: 'eq', value: id }],
    schema: 'sales',
    table: 'orders',
    values,
  });
};
```

For an update, `Pick` the columns you write, as above. `Partial<RowValues<OrderRow>>`
also accepts `{ status: undefined }`, which writes NULL to a column that refuses it.

### Handle a constraint violation without leaking your schema

A `pg` error message names your tables, columns and indexes, and its `detail` line
quotes the values that collided. Every executor translates one before it reaches
you, so what you catch is typed and safe to act on:

```ts
import { insertRow } from '@lcabrera/server/db/insert-row.util';
import { UniqueConstraintViolationError } from '@lcabrera/server/errors/unique-constraint-violation.error';

try {
  await insertRow({ schema: 'sales', table: 'orders', values });
} catch (error) {
  if (error instanceof UniqueConstraintViolationError) {
    // `constraint` is the index Postgres refused — map it to the field that owns it.
    return { field: fieldForConstraint(error.fields.constraint), ok: false };
  }
  throw error;
}
```

The message on a translated error is ours, not the driver's; the original stays on
`error.cause` for your server logs. `PersistenceError` is the base class, so one
`instanceof PersistenceError` catches every translated failure.

These are **classes**, so they are server-side only. If you are on a framework
that serialises loader/action results — React Router single fetch, for one —
convert to plain data before returning; class instances lose their methods
silently.

### Make a read-then-write atomic

```ts
import { getMaxValue } from '@lcabrera/server/db/get-max-value.util';
import { insertRow } from '@lcabrera/server/db/insert-row.util';
import { withTransaction } from '@lcabrera/server/db/with-transaction.util';

const order = await withTransaction({
  run: async (tx) => {
    const maxId = await getMaxValue({
      column: 'id',
      schema: 'sales',
      table: 'orders',
      tx,
    });

    return insertRow({
      schema: 'sales',
      table: 'orders',
      tx,
      values: { ...values, id: maxId + 1 },
    });
  },
});
```

Two things to know. **Pass `tx` to every step** — an executor called without it
uses the pool singleton, so it runs on a different connection, outside your
transaction, and commits on its own. And **a transaction alone does not close a
read-then-write race**: under READ COMMITTED two sessions can still read the same
`MAX`. Take a lock (`pg_advisory_xact_lock`) or retry on the typed `23505`; better
still, give the column a sequence.

### Run a transaction as an actor and a tenant

Row-level security policies and change-log triggers read the tenant and the
acting person from settings of the current transaction: `app.tenant_id`,
`app.actor_id` and `app.actor_kind`. These helpers set them with
`set_config(name, value, true)` and bound parameters, so each setting ends with
its transaction, on commit and on rollback alike, and the pooled connection goes
back to the pool with no tenant and no actor.

```ts
import { insertRow } from '@lcabrera/server/db/insert-row.util';
import { selectRows } from '@lcabrera/server/db/select-rows.util';
import { withActor } from '@lcabrera/server/db/with-actor.util';
import { withTenant } from '@lcabrera/server/db/with-tenant.util';

const rows = await withTenant({
  run: (tx) => selectRows({ schema: 'sales', table: 'orders', tx }),
  tenantId,
});

await withActor({
  actor: { id: userId, kind: 'user' },
  run: (tx) => insertRow({ schema: 'sales', table: 'orders', tx, values }),
  tenantId,
});
```

- **A tenant is required.** `withTenant` and `withActor` throw a `RangeError`
  before they borrow a connection when `tenantId` is missing or not a uuid, so
  nothing ever runs without a tenant.
- **An actor** is `{ id, kind }`, where `kind` is `user`, `visitor`, `script` or
  `system`. The id is sent as text; a `user` id must be a uuid, and an invalid
  actor is refused the same way, before any query.
- **`setActor({ tx, actor, tenantId })`** is for code that already holds a
  transaction. It sets the tenant too. When the transaction already runs for a
  different tenant it throws instead of switching, so one transaction never
  writes for two tenants; the same tenant again is accepted. Call it inside a
  transaction: outside one, Postgres discards a transaction-local setting at once.
- **`withTenant` sets no actor.** Use it for reads, and `withActor` for writes a
  change log should attribute.

#### A process that serves one tenant

`resolveTenant({ env, schema, table })` reads `TENANT_KEY` from `env` and
returns the `id` of the row of `schema.table` whose `key` column equals it. The
table is yours; the package reads its `id` and `key` columns and creates
nothing, so it checks the key it is given: it throws when no row or more than
one row has that key, naming both. Call it once, at startup, and keep the result:

```ts
import { resolveTenant } from '@lcabrera/server/db/resolve-tenant.util';

const tenantId = await resolveTenant({
  env: process.env,
  schema: 'app',
  table: 'tenants',
});
```

A top-level `await` in your server entry makes a missing or empty `TENANT_KEY`,
or a key no row has, stop the process before it serves a request, with a
message that names the variable or the key. Pass the value to `withTenant` for
a request that has no session. `readTenantKey` in `env.schema` reads the
variable on its own; it is not part of `readEnvConfig`, so a pool never
requires it.

### Map a table's filter state into a query

```ts
import { toQueryFilters } from '@lcabrera/server/filters/to-query-filters.util';

const filters = toQueryFilters({
  filters: {
    country: { type: 'multiSelect', values: ['NL', 'BE'] },
    total: { operator: 'between', type: 'number', value: 100, value2: 500 },
  },
});
```

The result drops straight into any descriptor's `filters`, so the filter UI and
the query layer share one vocabulary. Pass `timeZones` to start the days of a
date filter in a column's zone, as
[the reader does](#filter-a-date-column-by-calendar-day). Note the filter shapes are written for a
control the user is still editing — `between` carries `value`/`value2`, and a
number filter's `value` may be `undefined` mid-typing — so they are laxer than a
query contract would choose on its own.

### Store a credential you can never read back

`hashSecret` and `isSecretHashValid` deliberately say _secret_, not _password_ or
_token_: those are the same problem, and one audited pair means credential
hashing has a single shape everywhere.

```ts
import { hashSecret } from '@lcabrera/server/crypto/hash-secret.util';
import { isSecretHashValid } from '@lcabrera/server/crypto/is-secret-hash-valid.util';

// `plaintext` is whatever the user just typed — never stored, never logged.
export const toStoredHash = (plaintext: string) =>
  hashSecret({ secret: plaintext });

export const matches = ({
  attempt,
  stored,
}: {
  readonly attempt: string;
  readonly stored: string;
}) => isSecretHashValid({ secret: attempt, secretHash: stored });
```

`isSecretHashValid` compares in constant time and returns `false` rather than
throwing on a malformed stored hash, so a corrupt row is an auth failure and not
a 500. It is synchronous, so the whole process waits while it runs; a login uses
`isLoginSecretValid` instead.

### Limit attempts and check a login

`isLoginSecretValid` is the check to use in a login. It runs scrypt off the main
thread, so other requests go on while it works, and it does the same scrypt work
for an unknown user and for a malformed hash as for a wrong password, so the time
it takes does not show which accounts exist. `isSecretHashValid` does neither.

The limits come **before** the check. An attempt is counted at the moment it is
allowed, so simultaneous requests cannot slip through together. A login that succeeds
gives its attempt back, and so does one the server was too busy to check.

`startLoginSession` runs that whole login in one call. It asks each limit, looks the
user up, checks the secret, deletes expired sessions, locks and re-checks the user, and
creates the session, in that order. The cookie and the messages stay yours. It answers
one of four results:

| `status`  | When                                                                 | The attempt                 |
| --------- | -------------------------------------------------------------------- | --------------------------- |
| `started` | The secret is right; carries `token` and `expiresAt`                 | Given back to every limit   |
| `refused` | No such user, a wrong secret, or a hash that changed before the lock | Counted against every limit |
| `busy`    | The line of checks is full                                           | Given back to every limit   |
| `limited` | A limit refused; carries `retryAfterSeconds`, the wait of that limit | Counted against none        |

Every result but `limited` also carries `user`, the user `findUser` answered:
`undefined` for no such user, and never `undefined` for `started`.

This is a complete login for React Router: log in, and later find and end the session.
In another framework only the answers and the cookie change. The session functions
and their table are explained in [the next section](#keep-a-login-in-your-own-table).
This part is `login.server.ts`:

```ts
import { createCookie, data, redirect } from 'react-router';

import { updateRows } from '@lcabrera/server/db/update-rows.util';
import { createRateLimiter } from '@lcabrera/server/rate-limit/create-rate-limiter.util';
import { getClientAddress } from '@lcabrera/server/rate-limit/get-client-address.util';
import { endSession } from '@lcabrera/server/sessions/end-session.util';
import { findSession } from '@lcabrera/server/sessions/find-session.util';
import { startLoginSession } from '@lcabrera/server/sessions/start-login-session.util';

const MAX_PASSWORD_LENGTH = 200;
const SESSION_SECONDS = 7 * 24 * 60 * 60;

const sessionTable = { schema: 'public', table: 'admin_sessions' };
const sessionCookie = createCookie('example_admin_session', {
  httpOnly: true,
  maxAge: SESSION_SECONDS,
  path: '/',
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
});

// At module level: a limiter created inside the handler starts at zero every time.
const limitByAddress = createRateLimiter({ limit: 20, windowMs: 15 * 60_000 });
const limitByEmail = createRateLimiter({ limit: 10, windowMs: 15 * 60_000 });

const refuseLogin = (status: number) =>
  data({ message: 'Wrong email or password.' }, { status });

export const handleLogin = async (request: Request) => {
  const form = await request.formData();
  const email = form.get('email');
  const password = form.get('password');
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return refuseLogin(400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const address = getClientAddress({
    forwardedFor: request.headers.get('x-forwarded-for'),
    trustedProxies: 1,
  });
  const login = await startLoginSession({
    ...sessionTable,
    // Yours: answers `{ id, secretHash }`, or `undefined` when no user has this email.
    findUser: () => findUserByEmail(normalizedEmail),
    lifetimeSeconds: SESSION_SECONDS,
    limits: [
      { key: address, limiter: limitByAddress },
      { key: normalizedEmail, limiter: limitByEmail },
    ],
    // Locks the user's row and finds it only if the password is still the one checked.
    lockUser: async ({ tx, user }) => {
      const [unchanged] = await updateRows({
        filters: [
          { column: 'id', operator: 'eq', value: user.id },
          { column: 'password_hash', operator: 'eq', value: user.secretHash },
        ],
        returning: ['id'],
        schema: 'public',
        table: 'admin_users',
        tx,
        values: { password_hash: user.secretHash },
      });

      return unchanged !== undefined;
    },
    secret: password,
  });

  switch (login.status) {
    case 'busy': {
      return data(
        { message: 'Busy. Try again shortly.' },
        { headers: { 'Retry-After': '5' }, status: 503 },
      );
    }
    case 'limited': {
      const seconds = String(login.retryAfterSeconds);
      return data(
        { message: `Too many attempts. Try again in ${seconds} seconds.` },
        { headers: { 'Retry-After': seconds }, status: 429 },
      );
    }
    case 'refused': {
      return refuseLogin(401);
    }
    case 'started': {
      return redirect('/admin', {
        headers: { 'Set-Cookie': await sessionCookie.serialize(login.token) },
      });
    }
  }
};

export const getLoggedInUser = async (request: Request) => {
  const token = await sessionCookie.parse(request.headers.get('Cookie'));
  const session = await findSession({ ...sessionTable, token });

  return session && findUserById(session.userId);
};

export const handleLogout = async (request: Request) => {
  const token = await sessionCookie.parse(request.headers.get('Cookie'));
  await endSession({ ...sessionTable, token });

  return redirect('/login', {
    headers: { 'Set-Cookie': await sessionCookie.serialize('', { maxAge: 0 }) },
  });
};
```

And this is the route that uses it, `login.tsx`:

```tsx
import type { Route } from './+types/login';

import { handleLogin } from './login.server';

export const action = ({ request }: Route.ActionArgs) => handleLogin(request);

// Without this export React Router drops `Retry-After`.
export const headers = ({ actionHeaders }: Route.HeadersArgs) => actionHeaders;

export default function Login({ actionData }: Route.ComponentProps) {
  return (
    <form method='post'>
      <input aria-label='Email' name='email' type='email' />
      <input aria-label='Password' name='password' type='password' />
      <button>Log in</button>
      {actionData && <p role='alert'>{actionData.message}</p>}
    </form>
  );
}
```

React Router keeps the status and the cookies of an action, but leaves its other headers
out of the answer unless the route has that `headers` export. This holds for `data()`
and for a returned `Response`, with and without JavaScript in the browser.

**The login call**

- **The limits are asked in the order you list them, and the first that refuses ends
  the login.** The later ones are not asked, so a key that a refused visitor makes up
  never reaches a later limit's store. `retryAfterSeconds` is the wait of the limit
  that refused, which is the larger wait whenever an earlier limit allowed the attempt.
  When the first limit refuses, the later ones were not asked and their waits are
  unknown. An attempt an earlier limit counted is given back when a later one refuses,
  so a refused attempt is counted against none, as with one limiter.
- `findUser` runs only after every limit allows the attempt. An unknown user and a user
  whose `secretHash` is `null` get the same scrypt work as a wrong secret, and the same
  `refused`.
- `lockUser` runs in the transaction that creates the session, with that transaction's
  `tx`. Answer `true` only when the user's row still holds the `secretHash` that
  `findUser` answered; `false` answers `refused`.
- It throws a `RangeError` for a `lifetimeSeconds` that is not a whole number, an empty
  `scope` or a `tenantId` that is not a uuid, and an `Error` for a `schema` or `table`
  that is not a safe name, before any limit counts the attempt. `scope` and `tenantId`
  then reach `createSession` as they are.
- When a limit's store, `findUser`, `lockUser` or the database fails, it rejects with
  that failure, and the attempts already counted stay counted. `LoginQueueFullError`
  never reaches you: it is the `busy` answer.
- The limit step alone is `combineRateLimits`, from `rate-limit/combine-rate-limits.util`,
  for an action that is not a login: `{ checks }` in, one `RateLimitResult` out, whose
  `giveBack` gives the attempt back to every limit.

**The password check**

- Limit the length of the submitted password first, as above. scrypt reads all of
  it, so a very long one costs time and memory. Apply the same limit where the
  password is set.
- At most 2 checks run at once and 32 more wait, in order of arrival, per process.
  scrypt uses Node's small shared thread pool, which file access needs too.
  When the line is full, `isLoginSecretValid` rejects with `LoginQueueFullError`
  before it does any scrypt work or looks at the stored hash. Both numbers are fixed.
- Give one answer for an unknown user and a wrong password. Two different texts
  tell what the equal work hides.

**The limiter**

- The window slides: an attempt stops counting `windowMs` after it was made. A
  refused attempt is not counted, so trying on while refused does not extend the
  wait.
- `retryAfterSeconds` is a whole number, rounded up: at least 1 when refused and 0
  when allowed.
- `giveBack()` removes that one attempt and leaves earlier failures counted. A
  second call does nothing, and neither does one for a refused attempt.
- **Counts live in the memory of one process.** They are gone after a restart, and
  with several processes each one allows the full limit. Pass a `store` to keep
  them elsewhere.
- **The memory store holds at most 100,000 keys** per limiter; set `maxKeys`, up
  to 1,000,000, to change that. Its size also grows with `limit`, because the time
  of every counted attempt is kept, so lower `maxKeys` when you raise `limit`. At
  the maximum number of keys, a new key replaces the key whose last counted
  attempt is the longest ago, whether or not that attempt was given back. Every
  key whose attempts have all expired comes before any key with a newer attempt,
  so expired keys go first. Someone who can use that many different keys can
  therefore erase their own count.
- **List the limit by address before the limit by email**, so one visitor cannot
  fill the store with invented email addresses.
- **A limit by email lets anyone lock that person out**, by failing on purpose with
  their address. Without it, someone with many addresses can try many passwords on
  one account. Choose knowingly; a higher limit per email makes a lockout harder to
  cause.
- Spell a key the way your lookup compares it, such as lower case for an email, or
  each spelling gets a count of its own.
- `totalLimit` caps all keys together. It suits a public action such as posting a
  comment. **Do not use it for a login**: a few addresses can use it up and keep
  everyone else out.
- Keys are never logged. The memory store keeps a SHA-256 digest of each key, so a
  long key takes no more memory than a short one.

**A store of your own** implements `RateLimitStore` from `rate-limit.types`: one
function, `countIfAllowed`, that checks both limits and counts the attempt in **one
atomic step**. Reading the count first and writing it afterwards lets simultaneous
attempts through. Give each limiter its own store, or its own name inside a shared
table, so that two limiters never share a count. When a store fails, the limiter
rejects; it never allows the attempt by itself.

**The visitor's address**

- **A limit per visitor needs a proxy in front** that appends to
  `X-Forwarded-For`, such as nginx with
  `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`. Without one there
  is no header to trust. The process must be reachable only through that proxy,
  because someone who connects directly writes the whole header. The same happens on
  every path where the proxy does not set it: the visitor's own header arrives
  unchanged, and an invented address in it is taken for the real one.
- **Set `trustedProxies` to the number of proxies of your own that append to the
  header**: 1 for a single nginx, 2 for a CDN in front of it. Entries are counted
  from the right, because everything further left can be invented by the visitor.
  A number that is too high reads an entry the visitor may have written, and the
  limit can be avoided. One that is too low reads the address of a proxy, and all
  visitors share one count. There is no default because neither mistake raises an
  error.
- **With 2 or more, each inner proxy must be reachable only through the one in front
  of it.** Someone who calls the inner nginx directly skips a proxy. The header is
  then one entry shorter on the right, and the entry that is read is one they wrote.
  Allow only the CDN's addresses to connect to it.
- The answer is `undefined` when the header has fewer entries than
  `trustedProxies`, or when the entry is empty or is not an address. It is never
  another entry.
- An IPv6 address is answered as its /64 block, such as `2001:db8:1:2::/64`, since
  one visitor can use every address in it. Two prefixes only carry an IPv4 address,
  and are answered as that address: `::ffff:203.0.113.7` and the well-known NAT64
  prefix, `64:ff9b::203.0.113.7`. No other prefix is taken apart. A port is left
  out.
- All attempts with an `undefined` key share one count, so a wrong setting shows up
  as a lockout and not as a missing limit. The first one in each limiter raises a
  process warning with code `LCABRERA_SERVER_RATE_LIMIT_NO_KEY`.
- **On your own machine, with no proxy, that warning is expected**: nothing sets the
  header. To give those attempts a key of their own, add
  `?? (process.env.NODE_ENV === 'development' ? 'development' : undefined)` after the
  `getClientAddress` call. Keep the condition. In production the same fixed key would
  still be one count for everyone, without the warning that says the proxy or
  `trustedProxies` is wrong.

**A limit in nginx as well** is an extra layer. The limiter in the app stays the real
control. Limit by method, not by path: nginx and a URL parser do not read every path
the same way, so a pattern for `/login` can be avoided. React Router runs an action
only for POST, PUT, PATCH and DELETE. The `map` below leaves out the methods that
run none, and nginx does not count a request with an empty key. Every other method
is counted.

This file belongs in the `http` context, such as nginx's `conf.d` directory:

```nginx
map $request_method $action_key {
  default $binary_remote_addr;
  GET     "";
  HEAD    "";
  OPTIONS "";
}

limit_req_zone $action_key zone=actions:10m rate=60r/m;

upstream app {
  server 127.0.0.1:3000;
}

server {
  listen 80;

  limit_req zone=actions burst=20 nodelay;
  limit_req_status 429;

  proxy_set_header Host $http_host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;

  location / {
    proxy_pass http://app;
  }
}
```

- It counts every form of the site together, per address. Choose a rate that suits
  normal use, and leave the strict limit on logins to the app.
- A `limit_req` or `proxy_set_header` inside a `location` replaces the inherited ones
  there. A `location` with one `proxy_set_header` of its own therefore needs all three
  lines again: without `X-Forwarded-For` the limit by address can be avoided, and
  without `Host`, React Router sees another origin than the browser's and refuses the
  login with status 400.
- To leave one harmless action out of the count, such as a theme setting, use
  `"$request_method:$request_uri"` as the source of the `map`, with the lines
  `"~^(GET|HEAD|OPTIONS):" "";` and `"~^POST:/settings/theme(\.data)?(\?|$)" "";`.
  Every other spelling of that path is still counted.
- **Behind HTTPS, React Router needs one more setting.** It compares the scheme of the
  page as well. The connection from nginx is plain HTTP, so without the setting every
  login gets status 400:
  - `react-router-serve` ignores `X-Forwarded-Proto` and has no option for it. Set
    `allowedActionOrigins` in `react-router.config.ts` to your own host, such as
    `['example.org']`, and build again. Other origins still get 400. `request.url`
    still starts with `http:`.
  - In an Express server of your own with `@react-router/express`, call
    `app.set('trust proxy', 1)` for one proxy. `request.url` then starts with `https:`
    and the config needs no entry. Express then believes `X-Forwarded-Host` as well, so set
    that header in nginx too.
- Do not derive `Secure` for a cookie, or a link in an email, from `request.url`. Take
  both from the app's own configuration.
- nginx counts every IPv6 address on its own and not per /64 block.
- Behind a CDN, the connection comes from the CDN, so its visitors share one count.
  Give nginx the visitor's address first, with its `realip` module and
  `set_real_ip_from` limited to the CDN's addresses.

### Keep a login in your own table

The session functions work on a table you create. Copy this into a migration and
change the names of the three tables:

```sql
CREATE TABLE admin_sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES admin_users (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  scope text CHECK (scope <> ''),
  tenant_id uuid REFERENCES tenants (id) ON DELETE CASCADE
);
CREATE INDEX ON admin_sessions (user_id);
CREATE INDEX ON admin_sessions (expires_at);
```

`scope` and `tenant_id` are optional. Leave out `tenant_id` when you keep no tenants,
and both when no session is ever limited to one purpose.

**The table**

- **The column names `token_hash`, `user_id` and `expires_at` are fixed**, and
  `expires_at` has to be `timestamptz`. So are `scope` and `tenant_id` when the
  table has them: `scope` is `text` and `tenant_id` is `uuid`. The schema and the
  table can have any name `insertRow` accepts: lower-case letters, digits and
  underscores, not starting with a digit.
- `user_id` has the type of your own user id. `findSession` answers it as `pg` reads
  it: an `integer` is a number, and a `bigint` or a `uuid` is a string.
- The token is in no column. The table holds its SHA-256 hash, so someone who reads
  the table or a backup of it cannot log in with what they find.
- Nothing deletes old rows by itself. **`deleteExpiredSessions` runs at each login**:
  `startLoginSession` calls it, and a login of your own has to call it too.
  `findSession` never answers an expired session, whether or not its row is still
  there.

**The functions**

- `lifetimeSeconds` is required, in whole seconds. The session ends that long after
  it was created, however often it is used.
- **The clock of the database decides when a session ends**, so app servers whose
  clocks differ agree about it.
- `undefined` from `findSession` always means "not logged in". When the database
  fails it throws a [typed error](#the-error-contract) instead.
- It answers the user's id and not the user. Load the user yourself, as
  `getLoggedInUser` does, so that a changed role counts from the next request.
- Every function takes `tx`. End the sessions of a user in the same transaction
  that changes the password, and **change the password first**. That locks the user's
  row:

```ts
import { updateRows } from '@lcabrera/server/db/update-rows.util';
import { withTransaction } from '@lcabrera/server/db/with-transaction.util';
import { endUserSessions } from '@lcabrera/server/sessions/end-user-sessions.util';

export const changePassword = async ({
  passwordHash,
  userId,
}: {
  readonly passwordHash: string;
  readonly userId: number;
}) =>
  withTransaction({
    run: async (tx) => {
      await updateRows({
        filters: [{ column: 'id', operator: 'eq', value: userId }],
        schema: 'public',
        table: 'admin_users',
        tx,
        values: { password_hash: passwordHash },
      });
      await endUserSessions({
        schema: 'public',
        table: 'admin_sessions',
        tx,
        userId,
      });
    },
  });
```

**A login that is being checked while the password changes** has no session to end yet.
That is why `startLoginSession` has `lockUser` lock the user's row and compare the hash
again in the transaction that creates the session. If the change comes first, the login
is refused and counts as a failed attempt. If the login comes first, the change waits
for it and then ends its session.

**A scope and a tenant**

- **`scope` limits a session to one purpose**, such as a login with a temporary
  password that may only set a new one. `findSession` answers `scope: null` for a
  full session. Treat a session with any other `scope` as holding no permission at
  all, and admit it only to the route that serves its scope. `createSession` throws a
  `RangeError` for an empty `scope`, because `''` reads as false in a check such as
  `if (session.scope)`; the `CHECK` keeps one out of the table too.
- **`tenantId` binds a session to the tenant it was opened for.** `findSession`
  answers it in lower case, or `null` for a session with no tenant; pass it to
  `withTenant` for the rest of the request. `createSession` and `endUserSessions`
  throw a `RangeError` for a `tenantId` that is not a uuid, before any query.
- **`endUserSessions` with a `tenantId`** ends the user's sessions in that tenant and
  leaves those in another tenant, and those with no tenant. Without one it ends them
  all.
- **The table stays out of row-level security.** A request finds its session before
  it knows its tenant, so the table gets no `toRowSecuritySql` policy and no
  `TENANT_ID_COLUMN_SQL` default: a session is read by the hash of its token and by
  nothing else. Name it in `toAppRoleSql`'s `tables`, like any table the app writes,
  and leave it out of the tables you pass to `toRowSecuritySql`.
  `createSession` with the `tx` of a `withTenant` stores the session in that
  transaction, like any other insert.
- **A table made without the two columns works as it is.** `createSession` names a
  column only when you pass its value, and `findSession` reads both from the row as
  JSON, so it answers `null` for a column the table does not have. A `scope` or a
  `tenantId` passed for a table without its column throws a
  [typed error](#the-error-contract); it is never dropped. Add the columns with:

```sql
ALTER TABLE admin_sessions
  ADD COLUMN scope text CHECK (scope <> ''),
  ADD COLUMN tenant_id uuid REFERENCES tenants (id) ON DELETE CASCADE;
```

**The cookie** is yours to set. The token is the whole login, so whoever has it is
logged in:

- `HttpOnly` keeps scripts in the page away from it.
- `SameSite=Lax` leaves it out of a form that another site posts. React Router's own
  check of the origin covers only routes with a component, so a logout route without one
  depends on this. Log out with a POST, so that a link cannot do it.
- `Secure` in production sends it over HTTPS only. Local development without HTTPS
  needs it off.
- **Give each site a cookie name of its own.** Browsers do not separate cookies by
  port, so two apps on `localhost` with the same name log each other out.

**A session or a signed ticket?** A ticket from `signAccessTicket` needs no table and
no read, but nothing can end it before it expires: not a logout, not a changed
password, not an administrator. Use a session for a login. Use a ticket for something
short, such as the connection in the next section.

### Keep a log of logins

`recordLoginEvent` writes one row for each login attempt and each logout, and
`deleteOldLoginEvents` removes the rows older than the number of days you keep. The
rows hold personal data, an address and a browser, so decide that number and delete on
time. Copy this into a migration and change the schema, the table and the type of
`user_id`:

```sql
CREATE TABLE app.login_events (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  at timestamptz NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('success', 'wrong_password', 'unknown_email', 'disabled', 'rate_limited', 'busy', 'logout')),
  user_id uuid,
  email text,
  address text,
  user_agent text,
  tenant_id uuid,
  CHECK (outcome <> 'unknown_email' OR (user_id IS NULL AND email IS NULL))
);
CREATE INDEX ON app.login_events (at);
CREATE INDEX ON app.login_events (user_id, at);
```

**The table**

- **The column names are fixed**, and `at` has to be `timestamptz`. So is `tenant_id`
  when the table has it, as a `uuid`. The type of `user_id` is yours. `id` is not
  written by the functions, so any key works; `uuidv7()` needs Postgres 18 or later.
- Leave out `tenant_id` when you keep no tenants. `recordLoginEvent` names the column
  only when you pass `tenantId`.
- Add a foreign key from `user_id` to your own people table, and from `tenant_id` to
  your tenants, with `ON DELETE CASCADE`, so a person's rows go when the person does.
- **The table stays out of row-level security**, like the session table. A login writes
  its row before it knows the tenant, and an unknown email belongs to no tenant. Name
  it in `toAppRoleSql`'s `tables` and leave it out of the tables you pass to
  `toRowSecuritySql`. Read one tenant's rows by filtering on `tenant_id`.

**The outcomes**

| `outcome`        | When                                                         |
| ---------------- | ------------------------------------------------------------ |
| `success`        | The password was right and a session was created             |
| `wrong_password` | The email matched a person and the password did not          |
| `unknown_email`  | The email matched no one                                     |
| `disabled`       | The password was right for a person who may no longer log in |
| `rate_limited`   | A limiter refused the attempt                                |
| `busy`           | `isLoginSecretValid` rejected with `LoginQueueFullError`     |
| `logout`         | A person ended their own session                             |

`LOGIN_OUTCOMES` lists them in this order, and `LoginOutcome` is their type.

**What a row keeps**

- **`at` is set by the database clock**, `statement_timestamp()`, never by the app
  server's, so a delete and a row agree on what a day is.
- `userId` is the person the email matched. Leave it out while no one is known, as for
  `unknown_email`, or for an attempt a limiter refused before the lookup.
- **No email is kept for `unknown_email`**, whatever you pass: people type their
  password into the email field, and text that matched no one may be one. The second
  `CHECK` holds the same rule in the table. For an outcome decided before the lookup,
  such as `rate_limited`, the text is unchecked too, so pass `email` only once it
  matched someone.
- `address` is what `getClientAddress` answered, the value the limiter counted, so the
  log and the limits name a visitor the same way. An IPv6 visitor is its /64 block.
- `userAgent` takes `request.headers.get('user-agent')` as it is; `null` stores no
  browser.

**What it throws**

- A `RangeError`, before any query, for an `outcome` that is not in `LOGIN_OUTCOMES`,
  for a `userId` with `unknown_email`, and for a `tenantId` that is not a uuid.
- An `Error`, before any query, for a schema or table name that is not lower-case
  letters, digits and underscores.
- A [`PersistenceError`](#the-error-contract) when the database refuses the row, such
  as for a missing table or column, a `CHECK` or a foreign key; a foreign key refusal
  is its subclass `ForeignKeyViolationError`.

**Recording at a login.** Extending `handleLogin` from
[the login section](#limit-attempts-and-check-a-login):

```ts
import type { LoginOutcome } from '@lcabrera/server/login-events/login-events.types';

import { recordLoginEvent } from '@lcabrera/server/login-events/record-login-event.util';

const loginEvents = { schema: 'app', table: 'login_events' };

const logLogin = ({
  address,
  email,
  outcome,
  request,
  userId,
}: {
  readonly address?: string;
  readonly email?: string;
  readonly outcome: LoginOutcome;
  readonly request: Request;
  readonly userId?: number;
}) =>
  recordLoginEvent({
    ...loginEvents,
    address,
    email,
    outcome,
    userAgent: request.headers.get('user-agent'),
    userId,
  });
```

- In the `limited` branch: `rate_limited`, with `address` and no `email`.
- In the `refused` branch: `unknown_email` when `login.user` is `undefined`, with no
  `userId`, and `wrong_password` with `userId: login.user.id` and the email otherwise.
- In the `busy` branch: `busy`, with `userId: login.user?.id`.
- In the `started` branch: `success`, with `userId: login.user.id`. To store the row
  and the session both or neither, call `recordLoginEvent` in `lockUser` instead, with
  its `tx`, once the row is found unchanged: that is the transaction that creates the
  session.
- In `handleLogout`: `logout`, with the `userId` of the session it ends.

**Deleting old rows.** Nothing deletes them by itself. Call `deleteOldLoginEvents`
from a scheduled job, or at each login as `deleteExpiredSessions` is called:

```ts
import { deleteOldLoginEvents } from '@lcabrera/server/login-events/delete-old-login-events.util';

const removed = await deleteOldLoginEvents({
  days: 90,
  schema: 'app',
  table: 'login_events',
});
```

- `days` is 90 unless you pass it (`LOGIN_EVENT_RETENTION_DAYS`). Each app sets its own
  number; it is a whole number from 1, and anything else throws a `RangeError` before
  any query.
- It removes the rows whose `at` is more than `days` days before
  `statement_timestamp()`, so app servers whose clocks differ remove the same rows. A
  row exactly that old stays until the next call.
- It answers how many rows it removed. The index on `at` keeps it from reading the
  whole table.

### Keep tenants apart in one database

Each tenant table carries a `tenant_id`, and row-level security lets a transaction see
and write only the rows of the tenant it set. The generators return SQL text.
**Paste the text into a migration file. Do not call the generators while
migrating.** Their output can change from one version of this package to the next,
and a migration that has run must stay the same. Generate the text once, check it,
and commit it with the migration.

```ts
import { POSTGRES_VERSION_GUARD_SQL } from '@lcabrera/server/tenancy/tenancy.constants';
import { toAppRoleSql } from '@lcabrera/server/tenancy/to-app-role-sql.util';
import { toLoginMembershipsSql } from '@lcabrera/server/tenancy/to-login-memberships-sql.util';
import { toLoginTemporaryPasswordsSql } from '@lcabrera/server/tenancy/to-login-temporary-passwords-sql.util';
import { toRowSecuritySql } from '@lcabrera/server/tenancy/to-row-security-sql.util';

const tables = ['memberships', 'temporary_passwords', 'projects', 'tasks'];

console.log(
  [
    POSTGRES_VERSION_GUARD_SQL,
    ...tables.map((table) => toRowSecuritySql({ schema: 'app', table })),
    toAppRoleSql({
      owner: 'app_owner',
      role: 'app_user',
      schema: 'app',
      tables,
    }),
    toLoginMembershipsSql({
      memberships: 'memberships',
      role: 'app_user',
      schema: 'app',
      tenants: 'tenants',
    }),
    toLoginTemporaryPasswordsSql({
      role: 'app_user',
      schema: 'app',
      table: 'temporary_passwords',
    }),
  ].join('\n'),
);
```

**The order in the migration**

1. `POSTGRES_VERSION_GUARD_SQL` first. On a server older than 18 it raises, so no
   statement after it runs.
2. The tables, with `TENANT_ID_COLUMN_SQL` as the definition of their `tenant_id`.
3. `toRowSecuritySql` for each tenant table.
4. `toAppRoleSql`, then the two login functions, which grant to that role.

**The tenant of a transaction** is the setting `app.tenant_id`. Set it inside the
transaction with `SELECT set_config('app.tenant_id', $1, true)`, so that it ends with
the transaction. On a pooled connection that had a tenant in an earlier transaction,
`current_setting('app.tenant_id', true)` reads back as `''` and not as `NULL`. Cast
straight to `uuid`, `''` throws. The column default and the policy turn it into
`NULL` first, so with no tenant set:

- a read finds no rows;
- an insert is refused. The app role gets the policy error (`42501`), because Postgres
  checks the policy before the constraints. A role that bypasses row-level security
  gets the `NOT NULL` error on `tenant_id` (`23502`).

**The keys are yours to write, in this shape.** Put `tenant_id` first in the primary
key and in every unique constraint, and point a child row at its parent through both
columns. With a foreign key on `parent_id` alone, a child row can point into another
tenant.

```sql
CREATE TABLE app.projects (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  id uuid NOT NULL DEFAULT uuidv7(),
  code text NOT NULL,
  PRIMARY KEY (tenant_id, id),
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.tasks (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  id uuid NOT NULL DEFAULT uuidv7(),
  project_id uuid NOT NULL,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id, project_id) REFERENCES app.projects (tenant_id, id)
);
```

**When a parent row is deleted**, this reference refuses the delete while a child row
points at it. To keep the child and clear its reference, declare `project_id` without
`NOT NULL` and name that column in the action:

```sql
FOREIGN KEY (tenant_id, project_id) REFERENCES app.projects (tenant_id, id)
  ON DELETE SET NULL (project_id)
```

A plain `ON DELETE SET NULL` clears both columns, `tenant_id` included. With the
`NOT NULL` above, the delete then fails with `23502` and nothing changes. If
`tenant_id` may be null, the delete succeeds and the child row belongs to no tenant,
so the policy hides it from all of them.

Choose `ON DELETE CASCADE` when the child means nothing without its parent, such as
the lines of an order: they are deleted with it. Choose `ON DELETE RESTRICT`, or no
action as in the table above, when someone has to deal with the children first. Both
refusals reach you as a `ForeignKeyViolationError`, and `fields.code` tells them apart:
`23001` for `RESTRICT`, `23503` for no action.

**The policy.** `toRowSecuritySql` adds one policy, `tenant_isolation`, for every
command. Its `USING` hides the rows of other tenants from reads, updates and deletes,
and its `WITH CHECK` refuses an insert or an update that names another tenant's id.
`FORCE ROW LEVEL SECURITY` holds the table owner to the policy too, so an app that
connects as the owner by mistake is still kept to one tenant. A superuser and a role
with `BYPASSRLS` are never held to it.

**The app role.** `toAppRoleSql` creates the role if it does not exist and then sets
`LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION`, so a role that
already existed with any of those rights loses it. Run it as a superuser. It sets no password:
set one outside the migration with `ALTER ROLE app_user PASSWORD '…'`. Before it grants
anything, it:

- revokes `EXECUTE` on every function in the schema from `PUBLIC`, and does the same
  for the functions `owner` creates later, through `ALTER DEFAULT PRIVILEGES`. Postgres
  lets `PUBLIC` run a new function unless told otherwise. That default is global, and
  a per-schema default can only add to a global one, so the later revoke has no
  `IN SCHEMA` and covers every function `owner` creates in the database. Grant
  `EXECUTE` explicitly on a function in another schema that `PUBLIC` should run.
- revokes `CREATE` on the schema from `PUBLIC` and from the role.

Then it grants `USAGE` on the schema and `SELECT, INSERT, UPDATE, DELETE` on each table
in `tables`, and nothing else: no `TRUNCATE`, `REFERENCES` or `TRIGGER`. A `serial`
column, or any default that calls `nextval`, needs `USAGE` on its sequence, so name
those in `sequences` (`<table>_<column>_seq` unless you named it yourself). A column
`GENERATED AS IDENTITY` needs no grant on its sequence.

**The login functions.** A login has to read before it knows the tenant, so it cannot
go through the policy. The two functions are `SECURITY DEFINER` with
`SET search_path = pg_catalog, <schema>, pg_temp`, only the app role may run them, and each
answers the rows of the one person whose id it is given. `pg_temp` comes last because
Postgres otherwise searches a caller's temporary tables first, so a caller could
shadow a table the function reads:

| Function                             | Answers                                                                      | Only the rows where                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `login_memberships(user_id)`         | `tenant_id`, and the tenant's `key` and `name`, and the membership `status`  | `status` is `active` or `invited`                                                                 |
| `login_temporary_passwords(user_id)` | `id`, `tenant_id`, `secret_hash`, `purpose`, `expires_at`, `failed_attempts` | `used_at` is null, `expires_at` is after `statement_timestamp()` and `failed_attempts` is below 5 |

- **Their column names are fixed.** The memberships table has `tenant_id`, `user_id`
  and `status`. The tenants table has `id`, `key` and `name`. The temporary-password
  table has `user_id`, `used_at` and the six columns in the table above. The column
  types are yours, and each function takes and answers them as you declared them.
- **The role that creates them must bypass row-level security**, a superuser or a role
  with `BYPASSRLS`. A function runs as its owner, and under `FORCE ROW LEVEL SECURITY`
  an owner that does not bypass it finds nothing.
- `statement_timestamp()` is the time the statement started, so a password that
  expires during a long transaction stops being answered.

### Record who changed a row

The trigger fills the audit columns of a table and appends one row to `audit_log` for
each insert, update and delete. Like the tenant SQL, the generators return text:
**paste it into a migration file, and do not call the generators while migrating.**

```ts
import { toAuditFunctionSql } from '@lcabrera/server/audit/to-audit-function-sql.util';
import { toAuditLogTableSql } from '@lcabrera/server/audit/to-audit-log-table-sql.util';
import { toAuditTriggerSql } from '@lcabrera/server/audit/to-audit-trigger-sql.util';

console.log(
  [
    toAuditLogTableSql({ role: 'app_user', schema: 'app' }),
    toAuditFunctionSql({ schema: 'app' }),
    toAuditTriggerSql({
      ignore: ['view_count'],
      key: ['tenant_id', 'id'],
      redact: ['secret_hash'],
      schema: 'app',
      table: 'projects',
    }),
    toAuditTriggerSql({ key: ['id'], schema: 'app', table: 'tenants' }),
  ].join('\n'),
);
```

Run it after `toAppRoleSql`, because the table grants to that role, and as the role
that owns the schema. Do not list `audit_log` in `toAppRoleSql`'s `tables`: that
grants `UPDATE` and `DELETE`.

**The log table.** `toAuditLogTableSql` writes this table, so its column names are
fixed:

```sql
CREATE TABLE app.audit_log (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id uuid DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  table_name text NOT NULL,
  row_key jsonb NOT NULL,
  action text NOT NULL,
  changes jsonb NOT NULL,
  actor_id uuid,
  actor_kind text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  transaction_id xid8 NOT NULL DEFAULT pg_current_xact_id()
);
```

It gets an index on `(tenant_id, at)`, the same row-level security as a tenant table
(`toRowSecuritySql`), and no trigger of its own. The app role can read the log but not
write it; only the trigger appends. It gets `SELECT` and nothing more, so an insert, an
update, a delete or a truncate as that role fails with `42501`. Delete old rows as the
owner role.

| Column           | Holds                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `tenant_id`      | The changed row's own `tenant_id`; for a table without one, the transaction's `app.tenant_id`       |
| `table_name`     | The changed table, without its schema                                                               |
| `row_key`        | The `key` columns as a JSON object, from the new row on insert and update and the old row on delete |
| `action`         | `insert`, `update` or `delete`                                                                      |
| `changes`        | On insert, the new row; on update, each changed column as `[old, new]`; on delete, the old row      |
| `actor_id`       | `app.actor_id` as a uuid, or `NULL` when the setting is missing, empty or not a uuid                |
| `actor_kind`     | `app.actor_kind`, or `system` when `app.actor_id` is missing or empty                               |
| `at`             | The start of the transaction                                                                        |
| `transaction_id` | `pg_current_xact_id()`, the same for every row one transaction writes                               |

**A write with no actor still succeeds.** `app.actor_id` and `app.actor_kind` are read
through `NULLIF(current_setting(…, true), '')`, like the tenant, so a missing setting
and the `''` a pooled connection keeps after an earlier transaction both mean no
actor: the row is logged with kind `system` and no `actor_id`. An actor whose id is not
a uuid keeps its kind and logs no `actor_id`. Set both inside the transaction with
`set_config(name, value, true)`, so they end with it.

**A table with no tenant column**, such as one holding the people or the tenants
themselves, is logged under the tenant the transaction set, so that tenant sees changes
to its people in its own history. When the transaction set no tenant either, the write
still succeeds and the log row has no tenant. The policy shows it to no tenant, so only
the owner role, or another role that bypasses row-level security, can read it.

**The audit columns.** Before each insert and update the trigger sets these columns,
when the table has them:

- on insert, `created_at` and `updated_at` to the start of the transaction, and
  `created_by` and `updated_by` to the actor;
- on update, `updated_at` and `updated_by` the same way, and `created_at` and
  `created_by` back to their old values, whatever the update set them to.

A value the statement passes for any of the four is replaced. Declare `created_by` and
`updated_by` as nullable uuid columns, because a write with no actor sets them to
`NULL`. A table without them is still logged.

**`toAuditTriggerSql` options**

- `key`: all the primary key columns, in the order of the key: `tenant_id` first for a
  tenant table. A composite key is logged as one object, such as
  `{ "tenant_id": "…", "id": 7 }`.
- `ignore`: columns whose change is not worth a log row, such as a view counter. An
  update that touches only ignored columns writes no log row, and one that touches
  others too leaves the ignored ones out of `changes`. Inserts and deletes still log
  them. `updated_at` and `updated_by` are always ignored.
- `redact`: columns logged without their value. On update, a changed redacted column
  appears in `changes` as `null` instead of `[old, new]`. On insert and delete, the
  snapshot has the column with the value `null`.

**The trigger function.** `audit_row()` is `SECURITY DEFINER` with
`SET search_path = pg_catalog, <schema>, pg_temp`, and `EXECUTE` is revoked from
`PUBLIC`. It writes the log row as its owner, which is how a row with no tenant gets
past the policy. So, as with the login functions, **the role that creates it must be a
superuser or have `BYPASSRLS`.** A row with a tenant is written under its own tenant,
whatever the transaction set.

#### Read the change log

`readAuditLog` answers one page of the log, newest first. Run it in the transaction that
sets the tenant, such as `withTenant`'s:

```ts
import { readAuditLog } from '@lcabrera/server/audit/read-audit-log.util';
import { withTenant } from '@lcabrera/server/db/with-tenant.util';

const { entries, nextCursor } = await withTenant({
  run: (tx) =>
    readAuditLog({
      before: url.searchParams.get('before') ?? undefined,
      filters: { actorId, actions: ['update', 'delete'], from, to },
      redact: { customers: ['password_hash'] },
      schema: 'app',
      tx,
    }),
  tenantId,
});
```

It answers only entries of the current tenant, also when the connection's role bypasses
row-level security. With no tenant set it answers none.

**Paging.** Pass `nextCursor` as `before` to get the next page; it is `undefined` on the
last one. A `before` that is not a cursor throws a `RangeError`. A page holds 50 entries
unless you pass `limit`, a whole number from 1. The entries of one transaction are always next to each other, and
may continue on the next page. With `filters.transactionId` and no `limit` you get the
whole transaction, however large; pass a `limit` when the id comes from a URL.

**Filters** combine with AND. An empty list matches nothing; leave the filter out to
match everything.

- `actorId`, `actorKinds`, `actions`, `tables`, `entryId` and `transactionId` match the
  columns of those names. Check an id that comes from a URL first: one that is not a uuid,
  or a transaction id that is not a number, fails in the database.
- `from` is inclusive and `to` is exclusive.
- `targets` is for the history of one thing. An entry matches when any one target does:

  ```ts
  targets: [
    { table: 'orders', rowKey: { id: orderId } },
    { table: 'order_lines', parent: { column: 'order_id', value: orderId } },
  ];
  ```

  `rowKey` compares key columns; part of a composite key is enough. `parent` finds the
  child rows: every row of the table for which some entry has that value in that column,
  and then all entries of those rows. An update stores only the columns it changed, so
  this is how an edit to a line is found by its order. It includes lines that were deleted
  or moved to another order. A row added before the log existed, and neither moved nor
  deleted since, has no entry that names its parent: add a `rowKey` target for it.
  Values are compared as text, so `7` and `'7'` are the same.

**Entries.** `changes` has one shape for every action, one item per logged column:
`{ column, before, after, isRedacted }`. On an insert `before` is `undefined`, on a delete
`after` is, and `null` means the column was empty. A redacted column has neither value. On
an insert or a delete the log stores a redacted value and an empty one alike, so list the
redacted columns in `redact` to have them marked. A number with more digits than
JavaScript keeps is answered as text.

**The index.** To show the history of one thing in a large log, add an index:

```sql
CREATE INDEX ON app.audit_log (tenant_id, table_name, at);
```

An index on `row_key` or `changes` does not help the app role. Under row-level security
Postgres does not use the `jsonb` operators in an index search, because they are not
marked leakproof.

#### Read the change log by save

People think in saves, and one save writes several entries. `readAuditSaves` answers one
page of saves, newest first unless you ask otherwise; a save is everything one transaction
wrote, as far as it matches the filters. Its `limit` counts saves, 50 unless you pass one, and a save is never
split between two pages.

```ts
import { isAuditSavesCursor } from '@lcabrera/server/audit/is-audit-saves-cursor.util';
import { readAuditSaves } from '@lcabrera/server/audit/read-audit-saves.util';

const before = url.searchParams.get('before') ?? undefined;

const { nextCursor, saves } = await withTenant({
  run: (tx) =>
    readAuditSaves({
      before: isAuditSavesCursor({ text: before }) ? before : undefined,
      filters: { tables: ['orders', 'order_lines'], verb: 'ship' },
      schema: 'app',
      tableOrder: ['orders', 'order_lines'],
      tx,
      verbs: [
        {
          action: 'update',
          column: 'shipped_at',
          isSet: true,
          table: 'orders',
          verb: 'ship',
        },
        { table: 'order_lines', verb: 'update' },
      ],
    }),
  tenantId,
});
```

Each save has `at`, `transactionId`, `actorId`, `actorKind`, `verb`, `isCut`, `cursor` and
its `entries`, in the shape `readAuditLog` answers. `before` takes the `nextCursor` of the
page before, or the `cursor` of any save; anything else throws a `RangeError`. The cursors
of the two readers are not interchangeable. Two saves with the same transaction id and
another time, as after a restored backup, stay apart.

`order: 'oldest'` answers the oldest saves first. Pass the same `order` for each page: `before`
then continues with the saves written after that one, up to the newest. The entries inside a
save keep their order.

**What names a save.** Its entries are sorted by the place of their table in `tableOrder`,
then rows that are new or gone before rows that changed, then as they were written. The
first entry names the save. The first rule in `verbs` that fits that entry gives its
`verb`; when none does, the verb is the entry's action. In a rule, only `table` and `verb`
are required:

- `action` leaves out entries of another action.
- `column` asks that the entry touched the column. An insert and a delete touch every
  column.
- `value` asks that the column was given that value, `isSet` that it was filled (`true`) or
  emptied (`false`). Neither fits a delete, nor a redacted column. On an insert the log
  stores a redacted value as an empty one, so list the redacted columns in `redact`.

**Filters** are those of `readAuditLog`, and two more:

- `verb` keeps the saves with that `verb`.
- `columns` leaves out an update that touched none of the columns listed for its table:
  `{ orders: ['status', 'note'] }`. Inserts and deletes stay, and a table you do not name
  is not filtered. An update of a listed column that is redacted stays too.

All filters except `verb` apply to the entries, before they are put together as saves. Pass
the tables the reader may see as `tables`, and nothing about a save tells of an entry in
another one: not its verb, not its place, not `isCut`. `withTotals: true` is the exception:
it adds `total`, the `size` and `tables` of the whole save, so that you can check whether
all of it may be undone. Do not show it.

`maxEntries` limits the entries of one save, for a list that would otherwise read an import
of thousands of rows; `isCut` says that there are more.

A `verb` that few saves have makes Postgres read the log until the page is full, so combine
it with a period in a large log.

#### Undo a change

`planAuditRevert` works out what to write to undo one entry of the log, or everything one
transaction wrote. It writes nothing. Your app checks the values and writes them, so the
undo is logged like any other change and can be undone too.

```ts
import { planAuditRevert } from '@lcabrera/server/audit/plan-audit-revert.util';
import { withActor } from '@lcabrera/server/db/with-actor.util';

await withActor({
  actor,
  run: async (tx) => {
    const plan = await planAuditRevert({
      schema: 'app',
      tables: { products: {}, product_texts: { ignore: ['views'] } },
      transactionId,
      tx,
    });

    if (!plan.ok) {
      return plan.refusal;
    }

    for (const step of plan.steps) {
      await writeStep({ step, tx });
    }
  },
  tenantId,
});
```

Plan and write in the same transaction: the rows it plans for are locked until that
transaction ends. The lock needs the `UPDATE` privilege on those tables. To ask for
confirmation first, plan once to show the page and again when it is submitted.

`tables` lists the tables that may go back, with two options each: `redact`, the columns
its trigger redacts, and `ignore`, columns to leave as they are. `skipTables` leaves
tables out of a transaction's plan; `skippedTables` in the answer names those that had an
entry.

**Steps** come in the order to run them, the last written row first. There is one per
row, however often it was written.

| `action` | Undoes    | Holds                                                           |
| -------- | --------- | --------------------------------------------------------------- |
| `update` | An update | `current` and `target`, with only the columns that would change |
| `delete` | An insert | `current`, the whole row                                        |
| `insert` | A delete  | `target`, the old row with its old key and tenant               |

- A row that was deleted and inserted again under the same key is an `update`.
- `rowKey` finds the row as it is now, also after an update that changed its key.
- `hasChangedSince` says that something happened to the row after the entries being
  undone. For an update that means one of the columns that go back; for the other two,
  anything.
- `created_at`, `created_by`, `updated_at`, `updated_by` and generated columns are never
  in `target`.

**Refusals.** `{ ok: false, refusal }`, where `refusal.reason` is one of these. One
refusal refuses the whole transaction.

| `reason`            | Meaning                                                                    |
| ------------------- | -------------------------------------------------------------------------- |
| `not-found`         | No such entry in this tenant                                               |
| `table-not-allowed` | `tables` names every table that is neither in `tables` nor in `skipTables` |
| `redacted`          | The old values of `columns` were never logged                              |
| `column-missing`    | `columns` no longer exist in the table                                     |
| `row-missing`       | The row is gone, or its key changed later                                  |
| `row-exists`        | A deleted row is there again                                               |
| `nothing-to-revert` | Every row is already as it was                                             |

**Values** can go into `insertRow`, `updateRows` and `deleteRows` as they are. They are what
the log's JSON holds, so a date or a time is text, and so is a number with more digits
than JavaScript keeps. One exception: for a `json` or `jsonb` column, pass
`JSON.stringify(value)`, because `pg` sends an array as a Postgres array.

**What it cannot know**

- Whether an old value is still valid, such as a category that was removed or a file that
  is no longer on disk. Check that before you write.
- A clash on a unique constraint other than the logged key. The write fails with
  `UniqueConstraintViolationError`.
- An order that foreign keys accept in every case. When one transaction writes a row, then
  the row it refers to, then the first row again, declare the foreign key `DEFERRABLE`.

### Hand out a temporary password

When an owner adds a person or resets a password, `createTemporaryPassword` gives out a
password that works once. It lives in a table of its own, never in the password column,
so a login can tell the two apart. Copy this into a migration and change the schema,
the table and the type of `user_id`:

```sql
CREATE TABLE app.temporary_passwords (
  tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid,
  id uuid NOT NULL DEFAULT uuidv7(),
  user_id uuid NOT NULL,
  secret_hash text NOT NULL,
  purpose text NOT NULL CHECK (purpose IN ('first', 'reset')),
  expires_at timestamptz NOT NULL,
  failed_attempts integer NOT NULL DEFAULT 0,
  used_at timestamptz,
  PRIMARY KEY (tenant_id, id)
);
CREATE INDEX ON app.temporary_passwords (user_id);
```

It is a tenant table, so it goes through the steps of
[the tenant section](#keep-tenants-apart-in-one-database): `toRowSecuritySql`, a place in
`toAppRoleSql`'s `tables`, and `toLoginTemporaryPasswordsSql`, which a login reads it
through. If you keep a change log, give the table its trigger with the hash redacted:

```ts
toAuditTriggerSql({
  key: ['tenant_id', 'id'],
  redact: ['secret_hash'],
  schema: 'app',
  table: 'temporary_passwords',
});
```

**The table**

- **The column names are fixed**, and so are `expires_at` as `timestamptz` and
  `failed_attempts` as an integer. The types of `id` and `user_id` are yours; the
  functions answer them as `pg` reads them, so an `integer` is a number and a `uuid` is
  a string. Add a foreign key from `user_id` to your own people table.
- **Only the hash is stored**: `secret_hash` holds the `hashSecret` scrypt hash with its
  own salt, so a copy of the table or of a backup logs nobody in. Because the salt
  differs per row, a password cannot be looked up by its hash: a login finds the rows by
  person and then checks each hash.
- Nothing deletes old rows. A used or expired row is never answered again, so delete
  it whenever you like.

**Issuing one.** Run it under the tenant the person belongs to, and show the password to
the owner once. Do not log it, and do not put it in a URL:

```ts
import { withActor } from '@lcabrera/server/db/with-actor.util';
import { createTemporaryPassword } from '@lcabrera/server/temporary-passwords/create-temporary-password.util';

const { expiresAt, password } = await withActor({
  actor: { id: ownerId, kind: 'user' },
  run: (tx) =>
    createTemporaryPassword({
      purpose: 'reset',
      schema: 'app',
      table: 'temporary_passwords',
      tx,
      userId: personId,
    }),
  tenantId,
});
```

- `purpose` is `first` for a person just added and `reset` for a forgotten password.
- `lifetimeSeconds` is 48 hours unless you pass it, in whole seconds. **The database
  clock sets the end**, as for a session.
- `words` and `digits` change what the password looks like. The default is two words
  from the package's own list and four digits. The list is lower-case English with no
  `i`, `l` or `o`, so nothing in a word can be read as `1` or `0`, and no word has an
  accent. `generateTemporaryPassword` takes the same two options, for a password you
  need without a row.
- Issuing another password leaves the earlier ones working until each is used, expires
  or reaches 5 wrong tries, though a login checks only the 3 newest. For a reset that replaces them, set `used_at` on the
  person's unused rows in the same transaction, before you create the new one.

**Checking one at a login.** A login does not know the tenant yet, so
`findTemporaryPassword` reads through `login_temporary_passwords`, which answers the
person's rows across tenants. It reads at most 3 of them
(`TEMPORARY_PASSWORD_LOOKUP_LIMIT`), those whose `expires_at` is latest, which with one
lifetime are the 3 issued last. An older row is not checked. It checks the password
with `isLoginSecretValid`, which runs scrypt off the main thread and compares in
constant time:

- **Always 3 checks.** A slot with no row is checked against a placeholder, and the
  match is picked only after all 3 have run. The time taken does not show how many rows
  the person has, whether they have any, or which one matched.
- **One check at a time.** The checks run one after another, so a lookup holds one
  place in the login queue, as a password login does. A person with many rows cannot
  fill the queue and refuse everyone else's login.

The writes then run under each row's own tenant:

```ts
import { withTenant } from '@lcabrera/server/db/with-tenant.util';
import { consumeTemporaryPassword } from '@lcabrera/server/temporary-passwords/consume-temporary-password.util';
import { countTemporaryPasswordFailure } from '@lcabrera/server/temporary-passwords/count-temporary-password-failure.util';
import { findTemporaryPassword } from '@lcabrera/server/temporary-passwords/find-temporary-password.util';

const temporaryPasswords = { schema: 'app', table: 'temporary_passwords' };

export const logInWithTemporaryPassword = async ({
  password,
  userId,
}: {
  readonly password: string;
  readonly userId: string;
}) => {
  const { candidates, match } = await findTemporaryPassword({
    password,
    schema: 'app',
    userId,
  });

  if (match === undefined) {
    for (const candidate of candidates) {
      await withTenant({
        run: (tx) =>
          countTemporaryPasswordFailure({
            ...temporaryPasswords,
            id: candidate.id,
            tx,
          }),
        tenantId: candidate.tenantId,
      });
    }
    return undefined;
  }

  const isUsed = await withTenant({
    run: (tx) =>
      consumeTemporaryPassword({ ...temporaryPasswords, id: match.id, tx }),
    tenantId: match.tenantId,
  });

  return isUsed ? match : undefined;
};
```

A `match` that comes back means "log the person in and send them to choose a password";
`match.purpose` says which of the two pages to show. Choosing the password is yours.

- **A wrong try is counted in one statement.** `countTemporaryPasswordFailure` adds 1 to
  `failed_attempts` only while the row is unused, unexpired and below 5, so ten wrong
  tries at once leave it at 5, never at 1 and never at 10. A row at 5 is answered by
  neither the login function nor the other two functions.
- **Using a password up is one statement too.** `consumeTemporaryPassword` sets
  `used_at` only while `used_at` is null, `failed_attempts` is below 5 and
  `expires_at` is after `statement_timestamp()`. Of two logins with the same password,
  one gets `true`. A row that reached 5 wrong tries or expired between the check and
  this statement is refused.
- **Put the login limits in front.** A wrong try is counted after its check, so
  guesses that arrive at the same moment are all checked before the count stops them.
  The limiters in [the login section](#limit-attempts-and-check-a-login) count each
  attempt when they allow it, and `isLoginSecretValid` refuses what its queue cannot
  hold.
- **The password is never logged.** None of the functions logs, and none puts the
  password in an error. Keep it out of your own logs, and redact `secret_hash` in the
  change log as shown above.

### Declare the permissions your code checks

A permission exists because some code checks it, so the code declares it and the
database follows. A role a tenant's owner builds can then only reference keys that
some check reads.

```ts
import { definePermissions } from '@lcabrera/server/permissions/define-permissions.util';
import type { PermissionOf } from '@lcabrera/server/permissions/permissions.types';

export const PERMISSIONS = definePermissions({
  invoices: ['create', 'read', 'void'],
  project_notes: ['read', 'update'],
});

export type PermissionKey = PermissionOf<typeof PERMISSIONS>;
```

`PermissionKey` is `'create_invoices' | 'read_invoices' | 'void_invoices' |
'read_project_notes' | 'update_project_notes'`, so a check that names a key the
declaration does not make fails to compile.

- **A key is `action_resource`.** Both parts are snake_case: lowercase letters and
  digits, words joined by one underscore, starting with a letter. Either part may
  hold an underscore, so nothing splits a key back into its parts; the table keeps
  `resource` and `action` in columns of their own.
- **`definePermissions` throws a `RangeError`** for a part that is not snake_case,
  and for two pairs that make the same key, such as `read` on `own_notes` and
  `read_own` on `notes`.
- **Labels are not part of the declaration.** Keep them in your translations, keyed
  by the permission key.

#### Write the keys in the migrate step

```ts
import { runInTransaction } from '@lcabrera/server/db/run-in-transaction.util';
import { syncPermissions } from '@lcabrera/server/permissions/sync-permissions.util';

const { added, retired, updated } = await runInTransaction({
  client,
  run: (tx) => syncPermissions({ permissions: PERMISSIONS, schema: 'app', tx }),
});
```

Call it after the migrations have run, as the role that owns the schema, and not
when the app starts. During a deploy two versions of an app can serve at once, each
with its own list, and a sync at start would have them undo each other. Without
`tx` it opens a transaction of its own on the pool.

- **It writes only what changed.** A key not in the table is inserted with its
  `resource` and `action`. A key already there and not retired is left alone, so a
  second sync with the same list writes no row. A retired key declared again loses
  its `retired_at`.
- **A key no longer declared is retired, not deleted.** Its row gets
  `retired_at = now()`, and the `role_permissions` rows that grant it stay, so the
  foreign key holds and a key that returns finds its grants where it left them.
- **It returns `{ added, retired, updated }`**, each a sorted list of keys.
  `updated` holds the keys already in the table that it rewrote: one that returned
  from retirement, or one declared under a different `resource` and `action` that
  make the same key.
- **It acts as the system.** It sets `app.actor_kind` to `system` and
  `app.actor_id` to `sync_permissions` for the rest of the transaction, so the
  change log files the sync under the system whichever actor the transaction had
  before.
- **Run it with no tenant set.** `permissions` has no tenant column, and the change
  log files a row of such a table under the transaction's tenant.
- **The app role cannot run it.** It gets `SELECT` on `permissions` and nothing
  more, so a sync as that role fails with `42501`.

#### The tables

`toRolesSchemaSql` writes the four tables that hold the keys, the roles of each
tenant, what each role grants and who holds which role, with the policies,
grants and triggers around them. Like the other generators it returns text:
**paste it into a migration file, and do not call it while migrating.**

```ts
import { toRolesSchemaSql } from '@lcabrera/server/permissions/to-roles-schema-sql.util';

console.log(
  toRolesSchemaSql({
    appRole: 'app_user',
    membersTable: 'memberships',
    schema: 'app',
  }),
);
```

Run it as the role that owns the schema, after `toAppRoleSql`, `toAuditLogTableSql`
and `toAuditFunctionSql`: it grants to the app role, puts the four tables in the
change log, and reads that log in a view. `membersTable` is your tenant members
table, keyed `(tenant_id, user_id)` as in
[Keep tenants apart in one database](#keep-tenants-apart-in-one-database). Leave the
four tables out of `toAppRoleSql`'s `tables`, because this text grants the app role
what it needs on each.

| Table              | Primary key                             | Columns and references                                                                                            |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `permissions`      | `key`                                   | `resource`, `action`, `retired_at`; `UNIQUE (resource, action)` and `CHECK (key = action \|\| '_' \|\| resource)` |
| `roles`            | `(tenant_id, id)`, `id` from `uuidv7()` | `key`, snake_case and unique within the tenant; `name`; `description`; `is_system`                                |
| `role_permissions` | `(tenant_id, role_id, permission_key)`  | references `roles` with `ON DELETE CASCADE`, and `permissions`                                                    |
| `user_roles`       | `(tenant_id, user_id, role_id)`         | references the members table and `roles`, both with `ON DELETE CASCADE`; indexed on `(tenant_id, role_id)`        |

Each table also has `created_at`, `created_by`, `updated_at` and `updated_by`, which
the change log fills. The column names are fixed: the calls that read and write
these tables use them.

- **The `key` of a role** is the snake_case name your code knows it by; `name` and
  `description` are what the tenant's owner sees and edits.
- **Row-level security** covers the three tenant tables, through `toRowSecuritySql`.
  `permissions` is global and has none. Every key of a tenant table starts with
  `tenant_id`, and the tables point at each other through it, so a role grants and
  is held only within its own tenant, and only by a member of it.
- **The app role gets `SELECT` on `permissions` and nothing more**, so only the
  sync, as the owner, writes keys. On the three tenant tables it gets `SELECT`,
  `INSERT`, `UPDATE` and `DELETE`.
- **The change-log triggers** are keyed `{key}` on `permissions`, `{id}` on
  `roles`, `{role_id,permission_key}` on `role_permissions` and `{user_id,role_id}`
  on `user_roles`. The log row carries the tenant in a column of its own.
- **`roles_log`** is a view over `audit_log` that keeps only the rows whose
  `table_name` is `roles`, `role_permissions` or `user_roles`, so no change to
  `permissions` appears in it. It reads the log with the rights of the role that
  queries it (`security_invoker`), so each tenant sees only its own rows, and the
  app role may read it and not write it. In `audit_log` itself, a `permissions`
  row carries the tenant the sync's transaction had set, because the table has no
  tenant column. A sync run with no tenant set, as
  [Write the keys in the migrate step](#write-the-keys-in-the-migrate-step) asks,
  leaves that `tenant_id` null, and the tenant policy then shows the row to no
  tenant.
- **A revoke is a `DELETE`** of the `role_permissions` or `user_roles` row. There
  are no `granted_by` or `granted_at` columns: the audit columns and the change log
  say who granted what and when. Deleting a role deletes its grants and its holders
  with it.

**The system role.** `owner` is the one role with `is_system`. It holds every key,
including keys added later, so it has no rows in `role_permissions`. Its `name` and
`description` may change; nothing else about it may:

| Refused                                                                   | By                                                                                             | SQLSTATE         |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------- |
| Deleting the system role, as any role                                     | the trigger `system_role_guard` on `roles`                                                     | `23001`          |
| Changing its `key`, `id` or `tenant_id`                                   | the same trigger                                                                               | `23001`          |
| Setting or clearing `is_system` on any role                               | the same trigger                                                                               | `23001`          |
| A `role_permissions` row for the system role, inserted or moved onto it   | the trigger `system_role_guard` on `role_permissions`                                          | `23001`          |
| A second system role, or a role keyed `owner` that is not the system role | `roles_system_is_owner`, `CHECK (is_system = (key = 'owner'))`, with `UNIQUE (tenant_id, key)` | `23514`, `23505` |
| A role `key` that is not snake_case                                       | `roles_key_snake_case`                                                                         | `23514`          |

Through an executor or `mapDbError`, a `23001` from these triggers arrives as a
`ForeignKeyViolationError`, the class a `RESTRICT` refusal gets. It carries no
`fields.constraint`, where a refusal by a foreign key names its constraint.

A tenant's second system role is refused by constraints rather than by the trigger.
A concurrent insert cannot slip past a unique key, and the seed's `ON CONFLICT`
can skip an `owner` that is already there, where a `BEFORE INSERT` trigger would
refuse it before the conflict was checked. The trigger refuses deleting the system
role to the owner role too, so removing a tenant's roles takes the trigger
disabled.

#### Seed each tenant its roles

```ts
import type { StartingRole } from '@lcabrera/server/permissions/permissions.types';

export const STARTING_ROLES: readonly StartingRole<PermissionKey>[] = [
  {
    key: 'editor',
    name: 'Editor',
    permissions: ['read_project_notes', 'update_project_notes'],
  },
  {
    description: 'Reads invoices and notes',
    key: 'viewer',
    name: 'Viewer',
    permissions: ['read_invoices', 'read_project_notes'],
  },
];
```

Every tenant needs its `owner` role from the moment it exists, so give a new tenant
its roles in the transaction that inserts it:

```ts
import { seedTenantRoles } from '@lcabrera/server/permissions/seed-tenant-roles.util';

await seedTenantRoles({ roles: STARTING_ROLES, schema: 'app', tenantId, tx });
```

As the app role, that transaction must run for the same tenant, such as through
`withTenant`; for any other tenant the policy refuses the rows with `42501`.

- **It writes `owner` as the system role**, with no rows in `role_permissions`,
  then each starting role with the keys it lists. `owner` takes the
  `{ name, description }` you pass as `owner`, or the name `Owner`.
- **It writes only the roles a tenant does not have.** A role whose `key` is
  already there is left as it is, with its grants, however the tenant's owner has
  edited it. So a second run changes nothing, and a starting role you add to the
  list later reaches every tenant that lacks it.
- **It returns `{ created }`**, the sorted keys of the roles it wrote.
- **It throws a `RangeError` before it borrows a connection** for a `tenantId` that
  is not a uuid, a role `key` that is not snake_case, `owner` among the starting
  roles, or a `key` listed twice. A permission key the sync never wrote fails the
  foreign key (`23503`), and nothing is written.
- Without `tx` it opens a transaction of its own on the pool.

**The tenants that already exist** get theirs in the migrate step, after
`syncPermissions`, because the starting roles grant keys the sync writes. Run it as
the owner role, which must bypass row-level security to write the rows of every
tenant:

```ts
await runInTransaction({
  client,
  run: async (tx) => {
    await syncPermissions({ permissions: PERMISSIONS, schema: 'app', tx });

    const { rows } = await tx.query('SELECT id FROM app.tenants');

    for (const { id } of rows) {
      await seedTenantRoles({
        roles: STARTING_ROLES,
        schema: 'app',
        tenantId: id,
        tx,
      });
    }
  },
});
```

**After the first bootstrap, only `syncPermissions` adds or retires a permission
key, never a migration.** Declare the key in code and the next migrate step writes
it. A key a migration inserted is one the code does not declare, so the next sync
retires it.

### Check what a person may do

A person's permissions are the union of the keys of the roles they hold in a tenant.
There are no deny rules. Read them once per request, inside the transaction that set
the session's tenant:

```ts
import { withTenant } from '@lcabrera/server/db/with-tenant.util';
import { hasPermission } from '@lcabrera/server/permissions/has-permission.util';
import { loadUserPermissions } from '@lcabrera/server/permissions/load-user-permissions.util';

const permissions = await withTenant({
  run: (tx) =>
    loadUserPermissions<PermissionKey>({
      membersTable: 'memberships',
      schema: 'app',
      tx,
      userId: session.userId,
    }),
  tenantId: session.tenantId,
});

if (!hasPermission({ key: 'void_invoices', permissions })) {
  throw new Response(undefined, { status: 403 });
}
```

- **It answers a `ReadonlySet` of keys**, sorted, with `isOwner` beside them. Pass
  your key union as the type argument and `hasPermission` refuses, at compile time, a
  key the declaration does not make.
- **The owner holds every key that is not retired**, including keys added after the
  tenant was seeded, with no rows in `role_permissions`.
- **Only an active member is an owner.** The owner role counts while the person's
  membership has the `status` `active`. While it is `invited` or `disabled`,
  `isOwner` is `false` and the role gives no keys. `isLastOwner` follows the same
  rule. Every other role gives its keys whatever the status is, so end a person's
  sessions when you disable them.
- **It answers what a person may do, not who may act on them.** An invited or
  disabled owner reads as a person with no owner rights here. Before you change
  someone else's account, ask [`canActOn`](#check-who-may-act-on-a-person).
- **`membersTable` is yours, with these columns:** `tenant_id`, `user_id` and
  `status`, as for the login functions.
- **A retired key is never answered**, even while a role still grants it.
- **A wider key covers its "own" key.** An action ending in `_own` names the same
  action on the person's own rows, so declare `read` and `read_own` on one resource.
  Holding `read_notes` answers `read_own_notes` as well, and the same holds for every
  action: `update_notes` covers `update_own_notes`. The rule reads the `resource` and
  `action` columns, so it applies only to keys the declaration makes.
- **Only the transaction's tenant counts.** The read keeps to the roles of the tenant
  in `app.tenant_id`, through the policy and through a condition of its own, so a role
  that bypasses row-level security still sees one tenant. With no tenant set it
  answers an empty set.
- Before any query, it throws a `RangeError` for a `userId` that is not a uuid, and
  an `Error` for a `schema` or `membersTable` that is not a safe identifier.

#### Keep a read to the person's own rows

`toOwnFilters` turns a permission and a rule for one resource into filters the query
builders take, so a list and its count apply the same condition:

```ts
import { getRowsCount } from '@lcabrera/server/db/get-rows-count.util';
import { selectRows } from '@lcabrera/server/db/select-rows.util';
import { toOwnFilters } from '@lcabrera/server/permissions/to-own-filters.util';

const own = toOwnFilters({
  action: 'read',
  permissions,
  resource: 'notes',
  rule: { column: 'assignee_id' },
  userId: session.userId,
});

if (!own.allowed) {
  throw new Response(undefined, { status: 403 });
}

const read = {
  allowedColumns: ['assignee_id', 'id', 'title'],
  filters: [...requestFilters, ...own.filters],
  schema: 'app',
  table: 'notes',
  tx,
};
const rows = await selectRows({ ...read, fields: ['id', 'title'], limit: 50 });
const total = await getRowsCount({ ...read, column: 'id' });
```

| The person holds      | It answers                                       |
| --------------------- | ------------------------------------------------ |
| `read_notes`          | `{ allowed: true, filters: [] }`, so every row   |
| only `read_own_notes` | `{ allowed: true, filters }` built from the rule |
| neither               | `{ allowed: false }`                             |

**The rule is yours, one per resource, and there is no default.** A row belongs to a
person only in the way your schema says it does, so nothing falls back to a column
such as `created_by`.

- `{ column: 'assignee_id' }`: the row's column holds the person's user id.
- `{ column: { source: 'project', column: 'lead_user_id' } }`: a column of one of the
  read's `joins` holds it, for a row that belongs to the person through the row it
  points at. Pass the same `joins` to the list and the count.
- `{ column: 'id', values }`: the row is the person's when its column is one of
  `values`, which you read for the person first, such as the ids of the records they
  are linked to through another table. An empty list matches no row.

The rule's column must be in `allowedColumns` when the read names them.

#### Check a grant before you write it

`canGrant` covers both ways a person passes on a permission: adding a key to a role,
and giving a role to a person, at an invitation too. Pass the keys involved and
whether the role is the tenant's system role:

```ts
import { canGrant } from '@lcabrera/server/permissions/can-grant.util';

const allowed = canGrant({
  granter: permissions,
  isSystemRole: role.is_system,
  permissions: roleKeys,
});
```

- **The granter must hold every key involved.** One it lacks refuses the whole grant.
- **Only an owner grants the system role.** That role has no rows in
  `role_permissions`, so `isSystemRole` is required: a non-owner who holds every key
  is still refused.
- **An owner may grant anything.** For anyone else, a role that still grants a
  retired key is refused, because no set holds a retired key. Pass the role's keys
  that are not retired.
- It is pure, so call it in the action, before the write, with the set
  `loadUserPermissions` answered for the person making the change.

#### Check who may act on a person

Disabling someone, removing them or giving them a new password can hand over
everything they hold. `canActOn` applies `canGrant`'s rule to a person:

```ts
import { canActOn } from '@lcabrera/server/permissions/can-act-on.util';

const allowed = await canActOn({
  granter: permissions,
  membersTable: 'memberships',
  schema: 'app',
  tx,
  userId,
});
```

- **The person's roles count whatever their membership's `status` is.** An invited
  or disabled owner has no owner rights yet, and a new password for them would give
  all of them. Only an owner acts on a person who holds the system role.
- **`granter` is the set `loadUserPermissions` answered** for the person making the
  change, so an owner who is not active is not an owner there.
- **Someone who is not a member of the tenant answers `false`,** to an owner too. A
  member with no role answers `true`.
- **It cannot see the person's roles in another tenant.** Where tenants share logins,
  someone who is a member here may be an owner elsewhere, and a new password given here
  opens their account there too. Do not let one tenant reset a login that belongs to
  several.
- **It is the second check, not the first.** It never asks whether the granter may
  manage people, so check that permission with `hasPermission` before it.
- **It does not stop a person acting on themselves.** Check that first if your app
  needs it.
- **It takes no lock.** Call it in the transaction that makes the change. If your app
  can give someone a role while it issues them a password, lock one row in both, such
  as the tenant's system role, before either reads anything.
- **A new owner needs a new password.** Whoever managed them before may know the old
  one, or hold a temporary one. When you give someone the system role, clear their
  password, retire their temporary passwords and end their sessions.
- It counts only the tenant in `app.tenant_id`, like `loadUserPermissions`.
- Before any query, it throws a `RangeError` for a `userId` that is not a uuid, and
  an `Error` for a `schema` or `membersTable` that is not a safe identifier.

#### Keep a tenant from losing its last owner

A tenant loses an owner when the owner role is taken away, when the membership is
disabled, or when its `status` changes. Before any of those, ask in the same
transaction:

```ts
import { isLastOwner } from '@lcabrera/server/permissions/is-last-owner.util';

await withTenant({
  run: async (tx) => {
    if (
      await isLastOwner({
        membersTable: 'memberships',
        schema: 'app',
        tx,
        userId,
      })
    ) {
      throw new Response('A tenant needs an owner.', { status: 409 });
    }

    await tx.query(
      `UPDATE app.memberships SET status = 'disabled' WHERE user_id = $1`,
      [userId],
    );
  },
  tenantId: session.tenantId,
});
```

- **It answers `true` only when the person is an active owner and no one else is.**
  An active owner holds the system role and has a membership whose `status` is
  `active`. A person who is not an owner gets `false`.
- **It locks the owner rows.** `SELECT … FOR UPDATE` takes the `user_roles` and
  membership rows of every active owner of the tenant, in `user_id` order, until the
  transaction ends. Two transactions that each remove one of two owners then run one
  after the other, and the second is told it holds the last owner.
- **The members table is yours, with these columns:** `tenant_id`, `user_id` and
  `status`, as for the login functions. `FOR UPDATE` needs `UPDATE` on it, which the
  app role has once the table is in `toAppRoleSql`'s `tables`.
- **Call it before the change, in the same transaction.** Called after the change, or
  in another transaction, it locks nothing the change depends on.
- It counts only the tenant in `app.tenant_id`, like `loadUserPermissions`.
- Before any query, it throws a `RangeError` for a `userId` that is not a uuid, and
  an `Error` for a `schema` or `membersTable` that is not a safe identifier.

### Test that one tenant never sees another's rows

`assertTenantIsolation` takes the same names as the tenant SQL and runs against the
database your tests migrate. It creates a second tenant, runs your `seed` in it, and then
checks the second tenant's rows from the first:

```ts
import { assertTenantIsolation } from '@lcabrera/server/test-helpers/assert-tenant-isolation.util';
import { createTemporaryPassword } from '@lcabrera/server/temporary-passwords/create-temporary-password.util';

it('keeps tenants apart', async () => {
  await assertTenantIsolation({
    appRole: 'app_user',
    schema: 'app',
    seed: async ({ tx }) => {
      await tx.query(
        `INSERT INTO app.memberships (user_id, status) VALUES ($1, 'active')`,
        [otherPersonId],
      );
      await createTemporaryPassword({
        purpose: 'first',
        schema: 'app',
        table: 'temporary_passwords',
        tx,
        userId: otherPersonId,
      });
      await tx.query(`INSERT INTO app.projects (code) VALUES ('isolation')`);
    },
    tables: ['memberships', 'temporary_passwords', 'projects'],
    tenantId: firstTenantId,
    tenants: 'tenants',
    userId: firstPersonId,
  });
});
```

**What it needs**

- The package's pool, set up from the `DB_*` variables, connects as a role that may
  insert into `tenants` and `SET ROLE` to `appRole`. The superuser that runs your
  migrations in a test database can do both.
- `tenantId` is a tenant your test already holds, and `userId` a person of that tenant
  who is not in the seed.
- `seed` runs as `appRole` in the second tenant. It writes at least one row into each
  of `tables`, and it writes through `tx`: the helper holds one connection for the whole
  check, so on a pool of one any other query waits until it times out. For the login
  check to mean anything, the seed's membership must be `active` or `invited` and its
  temporary password still usable.
- The second tenant's row gets only `id`, `key` and `name`, so every other column of
  `tenants` needs a default.
- Both login functions exist in `schema`: `login_memberships` from
  `toLoginMembershipsSql` and `login_temporary_passwords` from
  `toLoginTemporaryPasswordsSql`. The helper calls both every time, so a migration
  without one fails with `42883`, the code for a missing function, in a line such as
  `"app".login_temporary_passwords: a call with the first tenant's person failed with 42883`.
  That line means the function is missing, not that a tenant's rows leaked.

**What it checks.** It runs two transactions on one connection and rolls both back, so
the second tenant and the seed's rows are gone afterwards:

1. Each table in `tables` has row-level security enabled and forced. `FORCE` only
   changes what the table's owner sees, and the app role is not the owner, so this one
   is read from the catalog. No query the app role runs could show it.
2. The seed left a row of the second tenant in each table, read as the second tenant.
   A table with no such row cannot show that the first tenant is kept from it.
3. As `appRole` in the first tenant: a read of the second tenant's rows finds none, an
   update or a delete of them changes none, and an insert naming the second tenant is
   refused with `42501`. A refusal for lack of a grant counts as keeping them apart.
4. Called as `appRole` with `userId` and no tenant, `login_memberships` and
   `login_temporary_passwords` answer none of the second tenant's rows. A function that
   ignores the id it is given answers the seed's rows, which belong to another person.
5. In the second transaction, the connection had a tenant in the first one, so the
   setting now reads as `''`. As `appRole` with no tenant set, a read of each table
   finds no row and an insert of its defaults is refused with `42501`. A policy that
   casts the setting without `NULLIF` fails here with `22P02`. On a fresh connection
   the setting reads as `NULL`, and the same policy passes.

A failure names the table and what happened:

```text
Tenant isolation does not hold:
- "app"."projects": row-level security is not both enabled and forced, so the table's owner reads every tenant
- "app"."projects": an insert with no tenant, on a connection that had one, failed with 22P02, not with the policy's 42501
```

Before it connects, it throws a `RangeError` for a `tenantId` that is not a uuid or for
an empty `tables`. It writes `schema`, `tenants` and each of `tables` into the SQL, so
it throws an `Error` for any of those that is not a safe identifier. `appRole` and
`userId` are sent as bind parameters and are not checked as names.

### Test that a person with no permission is refused

`assertRoutesRefused` takes your server's request handler, so it needs no router. Sign
the requests in as a person who holds no permission, list the paths, and name the ones
that person may still open:

```ts
import { assertRoutesRefused } from '@lcabrera/server/test-helpers/assert-routes-refused.util';

it('refuses a person who holds no permission', async () => {
  await assertRoutesRefused({
    handler: (request) => handleRequest(request),
    headers: { cookie: `session=${noPermissionsSession}` },
    open: ['/', '/account'],
    paths: [
      '/',
      '/account',
      '/admin/users',
      '/admin/roles',
      '/admin/roles/new',
    ],
  });
});
```

- **Each path is sent in order**, as a `GET` to `http://localhost` with `headers`, and
  the body of the answer is cancelled unread. `handler` may return the `Response` or a
  promise of one.
- **A path not in `open` must answer `403`.** A redirect to a login page, a `200` or a
  `404` fails, because each of those means the request was not refused by a permission
  check. An open path must answer anything but `403`.
- **Only the paths you list are walked.** A route left out of `paths` is not checked.
- Before any request, it throws a `RangeError` for an empty `paths`, or for an `open`
  path that `paths` does not list.

### Authorize a connection with no database in the path

A **token** identifies _who_: long-lived, revocable, its hash stored and looked
up. A **ticket** grants _one thing, briefly_: it stores nothing and is verified by
re-deriving its HMAC — the shape to reach for when a channel must authorize on
connect, such as a WebSocket upgrade, with no query in the path.

```ts
import { isAccessTicketValid } from '@lcabrera/server/tickets/is-access-ticket-valid.util';
import { signAccessTicket } from '@lcabrera/server/tickets/sign-access-ticket.util';

const signingKey = readSigningKeyFromEnv();

const ticket = signAccessTicket({
  expiresAt: Date.now() + 30_000,
  secret: signingKey,
  subject: `run:${runId}`,
});

const allowed = isAccessTicketValid({
  now: Date.now(),
  secret: signingKey,
  subject: `run:${runId}`, // the subject actually requested, not a claimed one
  ticket,
});
```

Passing the **requested** subject rather than one parsed out of the ticket is what
makes the check meaningful: a valid ticket for a different subject fails. The
caller supplies `expiresAt` and `now`, which keeps both functions pure and makes
expiry trivially testable.

### Send an email

Set two variables: `RESEND_API_KEY`, and `EMAIL_FROM` as `address` or
`Name <address>` on a domain you verified with Resend.

The sender, `to` and `replyTo` each take one mailbox. A name with a `,`, `;`, `:` or
`@` goes in double quotes, as in `"Doe, Jane" <jane@mail.example>`. Without them it is
refused, because it could be read as a second address.

```ts
import { readEmailConfig } from '@lcabrera/server/email/read-email-config.util';
import { sendEmail } from '@lcabrera/server/email/sendEmail.service';
import { toEmailHtml } from '@lcabrera/server/email/to-email-html.util';

const setup = readEmailConfig({ env: process.env });

if (setup.status === 'incomplete') {
  console.warn('Email is off:', setup.problems); // names the variables, never a value
}

const text = 'Your order is on its way.\n\nhttps://shop.example/orders/123';

const result = await sendEmail({
  html: toEmailHtml({ language: 'en', origin: 'https://shop.example', text }),
  idempotencyKey: 'order-shipped/123',
  setup,
  subject: 'Your order is on its way',
  text,
  to: 'person@mail.example',
});

if (result.status !== 'sent') {
  console.warn(result.status, result.reason, result.message);
}
```

`setup` goes in as it is, incomplete or not. Do not log a ready one: it holds the
key. `replyTo` and `timeoutMs` are optional. The timeout is 10 seconds by default
and covers the whole call, the reading of the answer included.

What to do with each result:

| `status`  | What it means                                                                                                                                                                    | What to do                                                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `sent`    | The provider accepted the message. `id` is its id, or `undefined` when the answer could not be read.                                                                             | Mark it as sent. Never send it again, also without an `id`.                                                                         |
| `retry`   | A failure that passes by itself: `timed-out`, `unreachable`, `rate-limited`, `request-in-progress` or `provider-unavailable`.                                                    | Wait, then send the same message with the same `idempotencyKey`. Wait longer each time, and stop after as many tries as you choose. |
| `blocked` | Nothing is wrong with the message, but the account or the server needs a person: `setup-incomplete`, `key-rejected`, `sender-rejected`, `quota-exceeded` or `unexpected-answer`. | Keep the message, tell whoever runs the server, and send it once that is put right.                                                 |
| `refused` | This message can never go: `recipient-malformed`, `reply-to-malformed`, `subject-malformed`, `message-rejected`, `idempotency-key-malformed` or `idempotency-key-reused`.        | Do not try it again. Show or record the reason.                                                                                     |

- **The same `idempotencyKey` sends once, for 24 hours.** That is how long Resend
  remembers a key. A message that timed out may have gone out, so a retry after
  those 24 hours can send it twice. Make the key from what the message is about,
  such as `order-shipped/123`, not from the attempt. It takes 1 to 256 printable
  ASCII characters.
- **A retry must repeat the message exactly.** The same key with another subject,
  text or recipient is refused as `idempotency-key-reused`. The first message with
  that key may have gone out, so check before you send with a new key.
- **`message` and `reason` are safe to log.** They hold no key, address, subject
  or body, and no text of the provider, which can repeat any of them. The
  provider's own log has the details.
- **A line break in the sender, a recipient, `replyTo`, the subject or the key
  stops the call before any request**, so text a visitor typed cannot add a header.
  In the sender it counts as an incomplete setup and answers `blocked`.
- `sendEmail` answers every failure and throws only for a `timeoutMs` that is not a
  whole number from 1.
- In a test, pass your own `fetch`.

`toEmailHtml` escapes everything it is given and keeps the line breaks. An address
becomes a link only when its origin is exactly `origin`, so an address a visitor
typed, or one that only starts like yours, stays text. An optional `heading` goes above the text. `theme` takes
`backgroundColor`, `textColor`, `linkColor` and `fontFamily`; a value that could end
its style declaration throws a `RangeError`.

### Back up and restore a database and its folders

Each backup is a folder in `directory`, named by its UTC time
(`2026-12-20T16-30-05-123Z`), holding `database.sql` and a copy of each folder
under `folders/<name>`. It is written as `<name>.partial` and renamed only when
it is complete, so a backup that is listed is a whole one.

```ts
import { createBackup } from '@lcabrera/server/backup/createBackup.service';
import { createNodeBackupDependencies } from '@lcabrera/server/backup/createNodeBackupDependencies.service';
import { restoreBackup } from '@lcabrera/server/backup/restoreBackup.service';

const options = {
  connection: {
    database: 'PGDATABASE_NAME',
    password: 'PGSECRET',
    user: 'PGROLE',
  },
  directory: '/var/backups/my-service',
  dumpFlags: ['--no-owner', '--exclude-table-data=sessions'],
  folders: [{ name: 'uploads', path: '/srv/my-service/uploads' }],
  retention: { count: 14 },
  runner: { kind: 'compose', service: 'postgres' },
} as const;
const dependencies = createNodeBackupDependencies();

const { name, removed } = await createBackup({ dependencies, options });

await restoreBackup({
  confirm: async ({ name, word }) =>
    askSomeone(`Type ${word} to restore ${name}`),
  dependencies,
  name,
  options,
});
```

- **`connection` names environment variables, not values.** Each one is read
  from `dependencies.env` and handed to `pg_dump` and `psql` as `PGDATABASE`,
  `PGUSER`, `PGPASSWORD`, `PGHOST` and `PGPORT`, so the password never appears
  on a command line. An unset variable stops the backup before anything runs.
- **`runner`** is `{ kind: 'local' }` by default: `pg_dump` and `psql` from
  `PATH`, or from `binDirectory`. `{ kind: 'compose', service }` runs them with
  `docker compose exec` in that service, passing the variables by name only;
  leave `host` and `port` out there, since the programs connect inside the
  container. Every command is an argument list with no shell in between.
- **A dump is trusted only when its end holds pg_dump's completion line.** One
  that stops early, as after a full disk, throws `IncompleteDumpError` and its
  folder is removed. A failing `pg_dump` removes it too.
- **`retention`** is `{ count }`, the newest kept, or `{ maxAgeDays }`, read from
  the names. Pruning runs after each backup, oldest first, and never removes the
  backup just made. Without it every backup is kept.
- **`dumpFlags`** take long flags only. The flags that set the output, the
  format or the connection are refused, abbreviations included, because the
  backup needs a plain dump on its own standard output.
- **A restore changes nothing until the person types `confirmationWord`**
  (`restore` by default), or the caller passes `isConfirmed: true`. It then
  makes a backup of the current state, kept even if the retention would prune
  it, replaces each folder the backup holds, and reads the dump back in with
  `psql` in one transaction after emptying `schemas` (`['public']` by default).
  An error in the dump leaves the database as it was, and the saved state puts
  the folders back like any other backup.
- **`hooks`** run `beforeBackup` and `afterBackup` around every backup, the one
  a restore makes included, and `beforeRestore` and `afterRestore` around the
  restore itself, with the names of the restored and the saved backup. Running
  migrations after a restore, or copying a backup elsewhere, goes there.

The command reads the same options from a JSON file, `backup.config.json` in
the working folder by default, with every path relative to that file:

```json
{
  "connection": {
    "database": "PGDATABASE_NAME",
    "user": "PGROLE",
    "password": "PGSECRET"
  },
  "directory": "backups",
  "folders": [{ "name": "uploads", "path": "uploads" }],
  "retention": { "maxAgeDays": 30 },
  "runner": { "kind": "compose", "service": "postgres" },
  "hooks": { "afterRestore": ["npm", "run", "migrate"] }
}
```

```bash
lcabrera-backup create
lcabrera-backup list
lcabrera-backup prune
lcabrera-backup restore                 # lists the backups
lcabrera-backup restore 2026-12-20T16-30-05-123Z
lcabrera-backup restore 2026-12-20T16-30-05-123Z --yes --config ops/backup.json
```

A hook in the file is an argument list run in the file's folder, with
`BACKUP_NAME` set to the backup and, around a restore, `BACKUP_SAVED_AS` set to
the backup of the state it replaced. The command exits 0 when it is done, 1 when
it failed or a restore was not confirmed, and 2 when it could not read its
command line.

## Serve an HTTP API

This package and `@lcabrera/utils` are enough to put an HTTP API over a Postgres
table. No interface package is involved: you do not install `@lcabrera/ui` or
any component library, and you do not need a web framework. `@lcabrera/api`
installs with this package, because it declares the filter shapes a request
carries, but the example below does not import it.

```bash
npm install @lcabrera/server @lcabrera/utils
```

Install `@lcabrera/utils` directly even though this package depends on it: the
example imports it, and a strict package manager such as pnpm does not let you
import a dependency you did not declare.

The example is two files. `api.ts` is the endpoint, a function from a Web
`Request` to a `Response`, which is the shape Node, Deno, Bun and most routers
can call. `server.ts` serves it with `node:http`. The pool opens on the first
query, configured from `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and
`DB_PASSWORD` (`readEnvConfig` in `db/env.schema` lists the optional pool
settings).

```ts
// api.ts
import { insertRow } from '@lcabrera/server/db/insert-row.util';
import { toSerializableDbError } from '@lcabrera/server/errors/to-serializable-db-error.util';
import { UniqueConstraintViolationError } from '@lcabrera/server/errors/unique-constraint-violation.error';
import { createTablePageLoader } from '@lcabrera/server/table-page/create-table-page-loader.util';
import { createTablePageReader } from '@lcabrera/server/table-page/create-table-page-reader.util';
import { isObject } from '@lcabrera/utils/guards/is-object.util';
import { safeJsonParse } from '@lcabrera/utils/json/safe-json-parse.util';

type Item = {
  readonly id: number;
  readonly name: string;
  readonly status: string;
};

const TARGET = {
  allowedColumns: ['id', 'name', 'status'],
  schema: 'catalog',
  table: 'items',
};

const items = createTablePageReader<Item, 'id'>({
  defaultLimit: 50,
  fallbackSort: [{ columnKey: 'id', direction: 'asc' }],
  groupMaxRows: 5000,
  maxLimit: 500,
  primaryKey: 'id',
  target: TARGET,
});

const readItemsPage = createTablePageLoader(items);

const STATUS_BY_KIND = {
  'db-canceled': 503,
  'db-failed': 500,
  'grouping-refused': 422,
  'query-refused': 400,
  unexpected: 500,
} as const;

const toErrorResponse = (thrown: unknown) => {
  const error = toSerializableDbError(thrown);
  const status =
    thrown instanceof UniqueConstraintViolationError
      ? 409
      : STATUS_BY_KIND[error.kind];

  return Response.json({ error }, { status });
};

const readNewItem = async (request: Request) => {
  const body = safeJsonParse(await request.text());

  return isObject(body) && typeof body.name === 'string'
    ? { name: body.name, status: 'draft' }
    : undefined;
};

const createItem = async (request: Request) => {
  const values = await readNewItem(request);

  if (values === undefined) {
    return Response.json(
      { error: { kind: 'invalid-body', message: 'Send { "name": string }.' } },
      { status: 400 },
    );
  }

  const [item] = await insertRow<Item>({ ...TARGET, values });

  return Response.json(item, { status: 201 });
};

const route = async (request: Request) => {
  switch (request.method) {
    case 'GET': {
      return readItemsPage({ request });
    }
    case 'POST': {
      return createItem(request);
    }
    default: {
      return new Response(undefined, {
        headers: { allow: 'GET, POST' },
        status: 405,
      });
    }
  }
};

export const handle = async (request: Request) => {
  if (new URL(request.url).pathname !== '/items') {
    return new Response(undefined, { status: 404 });
  }

  try {
    return await route(request);
  } catch (error) {
    console.error(error);

    return toErrorResponse(error);
  }
};
```

```ts
// server.ts
import type { IncomingMessage, ServerResponse } from 'node:http';

import { closePool } from '@lcabrera/server/db/get-pool.util';
import { parsePositiveInteger } from '@lcabrera/utils/numbers/parse-positive-integer.util';
import { createServer } from 'node:http';
import { text } from 'node:stream/consumers';

import { handle } from './api.ts';

const toRequest = async (incoming: IncomingMessage) => {
  const url = new URL(incoming.url ?? '/', 'http://localhost');
  const method = incoming.method ?? 'GET';
  const hasBody = method !== 'GET' && method !== 'HEAD';

  return new Request(url, {
    method,
    ...(hasBody && { body: await text(incoming) }),
  });
};

const serve = async (incoming: IncomingMessage, outgoing: ServerResponse) => {
  try {
    const response = await handle(await toRequest(incoming));

    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(await response.text());
  } catch {
    outgoing.destroy();
  }
};

export const server = createServer((incoming, outgoing) => {
  void serve(incoming, outgoing);
});

server.listen(
  parsePositiveInteger({ fallback: 3000, value: process.env.PORT }),
);

process.once('SIGTERM', () => {
  server.close(() => {
    void closePool();
  });
});
```

`GET /items` reads the search params a paginated request already uses:
`limit`, `skip`, `cursor`, `sort` and a JSON `filter`. It answers
`{ data, hasMore }`, plus `total` on the first page. Page size is clamped to
`maxLimit`, and a request that sorts by nothing gets `fallbackSort`. A `filter`
the package cannot read, or one it refuses, gets a 200 with an empty page whose
`error` says why. It never becomes a read of the whole table. `POST /items`
inserts a row and returns it. `toRequest` passes on the method, the URL and the
body, which is all these two routes read; pass `incoming.headers` through as
well if your handler reads a header.

### The error contract

A raw driver error never reaches a response. A `pg` error message names your
tables, columns and indexes, and its `detail` line quotes the values that
collided, so three steps keep it out:

1. Every executor translates a driver rejection into a `PersistenceError`
   subclass before your code sees it. Its message is written by this package;
   the driver's error stays on `cause`.
2. `toSerializableDbError` turns whatever was thrown into plain data: a `kind`,
   that message and, for a database failure, the SQLSTATE `code`. Anything it
   does not recognise, your own code's errors included, becomes `unexpected`
   with a fixed message.
3. `handle` catches everything `route` throws and puts only that plain data in
   the body. The full error, `cause` included, goes to the server log.

The status codes are this example's choice, not the package's: 409 for a
unique-key conflict, 503 when `statement_timeout` stopped the query, 422 for a
grouped read the package refused, 400 for a request the package refused
because of what it named, and 500 for anything else.

A request that filters or sorts on a column `allowedColumns` does not list, or
sends a keyset cursor that does not match its sort, is refused with a
`QueryRefusedError` before any SQL runs. `toSerializableDbError` maps it to
`{ kind: 'query-refused', reason, message }`. The message is fixed for each
`reason` and does not repeat the column the request named; the error on the
server keeps the column for the log. A refused grouped read serialises as
`grouping-refused` the same way, with a fixed message for its `reason`. It
keeps `column` only when that column already passed the allow-list, so a
`unknown-column` or `duplicate-keys` refusal carries none.

The example attaches no `error` listener to the pool: `getPool` attaches its
own, so an idle connection that fails is dropped and reported as a process
warning rather than stopping the server (see Guarantees below).

## Guarantees

- **Node-only, enforced by the compiler** — no DOM lib, so browser globals fail
  typecheck.
- **No unfiltered mutations** — `buildUpdateQuery` and `buildDeleteQuery` require
  at least one filter and throw without one.
- **No raw driver errors escape** — every executor translates a `pg` rejection
  into a typed error carrying a message of ours; the driver's stays on `cause`.
- **Identifiers validated, values parameterised** — always, with an opt-in
  allow-list for request-derived column names.
- **A bounded pool** — `DB_POOL_MAX`, `DB_CONNECTION_TIMEOUT_MS`,
  `DB_IDLE_TIMEOUT_MS` and `DB_STATEMENT_TIMEOUT_MS` are optional and defaulted, so
  connection acquisition and statement duration are bounded out of the box rather
  than waiting forever.
- **An idle connection that fails does not stop the process** — `pg` emits
  `error` on the pool when a connection sitting idle in it drops, and an
  unhandled `error` event would throw. `getPool` attaches a listener, so the pool
  discards the connection and the next query opens a new one. While no other
  listener is attached, the failure surfaces as a process warning with code
  `LCABRERA_SERVER_POOL_IDLE_ERROR` (observe it with `process.on('warning', …)`).
  Attach your own with `getPool().on('error', …)` to receive the error itself;
  the warning is then left to you.
- **Memory use is bounded under a flood of logins** — the rate limiter keeps a
  maximum number of keys and the login check a maximum number of waiting calls.
  Neither uses a timer, so neither keeps the process alive.
- **Pure builders, isolated execution** — `query-builder/` never touches a
  connection.
- **Published as compiled ESM** (`.mjs` + `.d.mts`) with source maps and
  `"sideEffects": false`, mirroring the source tree one file per module.
- **95% coverage gate** — the build fails below it.

## Links

- [Repository](https://github.com/luciocabrera/lcabrera-stack) ·
  [this package's source](https://github.com/luciocabrera/lcabrera-stack/tree/main/packages/server)
- [Changelog](https://github.com/luciocabrera/lcabrera-stack/blob/main/packages/server/CHANGELOG.md)
- Companion packages: [`@lcabrera/utils`](https://www.npmjs.com/package/@lcabrera/utils)
  (pure helpers), [`@lcabrera/api`](https://www.npmjs.com/package/@lcabrera/api)
  (the browser half), [`@lcabrera/ui`](https://www.npmjs.com/package/@lcabrera/ui)
  (React components)

MIT © Lucio Cabrera
