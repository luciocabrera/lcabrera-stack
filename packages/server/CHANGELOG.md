# @lcabrera/server

## 0.32.0

### Minor Changes

- df4aa89: `createTablePageReader` takes `ignoreAccents`: `true`, or the columns to do it for. A text filter then finds `María` for `maria`, as a `Table` that holds all its rows does. `createGroupDetailReads` and `toQueryFilters` take it too, and so does an `ilike` or `notIlike` filter of a descriptor. It is off by default and needs no extension. On a big table the search takes several times as long without an index on the text without accents, and a trigram index on the plain column does not serve it. The README has the index to add.

### Patch Changes

- Updated dependencies [b520696]
- Updated dependencies [df4aa89]
  - @lcabrera/utils@0.10.0
  - @lcabrera/api@0.7.4

## 0.31.0

### Minor Changes

- 824d5ec: `createTablePageReader` takes `emptyValues`, which puts rows with no value in the sorted column last, or first, in both directions: `{ others: 'last', columns: { publishedOn: 'first' } }`. An entry of a descriptor's `sort` takes the same as `nulls`. Later pages follow the same order.

  Nothing changes for an existing app until it sets it. Before you do on a big table, know its cost: Postgres cannot use a plain index for a descending sort with empty values last, even on a `NOT NULL` column. On Postgres 18 with a million rows and an index on the sorted date, the first page newest first went from 0.04 ms to 16 ms, because it read the whole table. An index in that order, such as `CREATE INDEX ON app.posts ("publishedOn" DESC NULLS LAST)`, brought it to 0.07 ms.

- c651c4a: An app can change the filter of a column before the table page reader queries it, for a column that stores its values in one form, such as a phone number as digits only. `filterMappers` of `createTablePageReader` takes a function per column that answers the filter to use, or nothing to drop it. Pages, counts and groups all use it. `createGroupDetailReads` and `toQueryFilters` take the same option.

### Patch Changes

- 2a44604: The README and the type of a sort `order` say where NULL and an empty text go: NULL comes last, an empty text is a code like any other.
- Updated dependencies [3b3ba66]
  - @lcabrera/utils@0.9.0
  - @lcabrera/api@0.7.3

## 0.30.0

### Minor Changes

- d5f2b97: `createTablePageReader` takes `sortOrders`: per column, the codes in the order to sort them, or the name of a collation. A list can then follow the words a reader sees while its filter and its cursor keep the stored value, and `Á` can sort next to `A`. `reader.withSortOrders()` sets them for one request, for an order that depends on the language. The pages after the first one continue in the same order.

  `selectRows` and `buildReadQuery` take the same as `order` on an entry of `sort`. The types are `SortOrder` and `RowsReadSort`. A sort without an order builds the SQL it built before.

## 0.29.0

### Minor Changes

- d0430b2: `readAuditSaves` takes `order: 'oldest'` to read the change log from its oldest save to its newest. `nextCursor` and `before` continue in the order asked for, and without the option nothing changes.
- 9daf336: For `23503`, `ForeignKeyViolationError` no longer says a record is missing when a delete is refused. Postgres reports a delete of a row that others still reference with the same code as an insert that names a missing row, so that code now has one message that is true of both. `toSerializableDbError` sends it to clients.

  Breaking for callers:

  - The `message` for `23503` changed from `A referenced record does not exist.` to `This change was refused to keep linked records consistent.` Code that compares the text has to use the new one, or check `code` instead.

  The message for `23001` is unchanged, and so is `fields`. The README said `fields.constraint` tells a refused insert from a refused delete, which is wrong, and it no longer says so.

## 0.28.1

### Patch Changes

- 91f7a71: The README covers three things it left out:

  - How to write a foreign key between two tenant tables. Use `ON DELETE SET NULL (<column>)`: the plain form also clears `tenant_id`, so the delete fails, or leaves a row that belongs to no tenant. It also says when to choose `CASCADE` or `RESTRICT`, and which error each refusal raises.
  - What `key` and `ignore` hold in `toAuditTriggerSql`. `key` is the whole primary key, with `tenant_id` first for a tenant table.
  - The `LCABRERA_SERVER_RATE_LIMIT_NO_KEY` warning is expected in development with no proxy, and how to give those attempts a key of their own there.

- d1b78dd: A delete or update that `ON DELETE RESTRICT` or `ON UPDATE RESTRICT` refuses now arrives as a `ForeignKeyViolationError`, like a refusal by a foreign key with no action. Postgres 18 reports the `RESTRICT` refusal as `23001` instead of `23503`, and it used to arrive as a plain `PersistenceError`.

  - `fields.code` is still `23001`, so it tells the two refusals apart.
  - A check for `PersistenceError`, or for `fields.code === '23001'`, still works: `ForeignKeyViolationError` extends `PersistenceError`.
  - The message for `23001`, and what `toSerializableDbError` returns for it, are unchanged.
  - Any other `23001` is translated the same way, such as the one the system role's triggers raise. A trigger's error has no `fields.constraint` unless the trigger sets one.

## 0.28.0

### Minor Changes

- 8f4d699: `sendEmail` sends one message through the Resend HTTP API, with no SDK, and answers instead of throwing: `sent`, `retry` for a failure that passes by itself, `blocked` when the account or the server has to be put right first, or `refused` when the message can never go. Every failure has a reason and a text that is safe to log. It takes an idempotency key, so a retry does not send twice, and a timeout that covers the whole answer.

  `readEmailConfig` reads the key and the sender from the environment and names what is missing. `toEmailHtml` turns plain text into an HTML message and links only the addresses of your own site, and `escapeHtml` is there for a layout of your own.

## 0.27.0

### Minor Changes

- 049bb01: `createTablePageReader` returns a `date` column as its day, such as `2026-03-05`, instead of a `Date` at midnight in the server's time zone, so a table shows the stored day in every browser. This covers rows, group keys, `min` and `max`, and the cursor and group filter built from them. `timestamp` and `timestamptz` columns stay a `Date`.

  What to change: in the row type you give the reader, make each `date` column a `string` (`string | null` if it can be empty), then fix what the type check reports. Do this first, because the type check cannot see the change by itself: with the column still typed as a `Date`, code such as `row.starts_on.getTime()` or `toDayText(row.starts_on)` compiles and throws a `TypeError` when it runs. Drop `toDayText` on these values, since they are already the day. `formatDate` and a `date` column of `Table` take the text as it is. `new Date('2026-03-05')` is midnight in UTC, so it can read as the day before in a zone behind it.

  `selectRows` and `selectGroupedRows` take the driver's type parsers as `types`, and `DAY_TEXT_TYPES` from `@lcabrera/server/db/db.constants` gives your own reads the same day texts. Without it they return a `Date` as before.

## 0.26.0

### Minor Changes

- f51a691: `toDayText` turns a `date` column into its day, `YYYY-MM-DD`. The driver reads
  such a column as midnight in the server's own zone, which a date input cannot
  show and `toISOString()` can move to the day before.

### Patch Changes

- Updated dependencies [0280d7b]
  - @lcabrera/utils@0.8.1
  - @lcabrera/api@0.7.2

## 0.25.0

### Minor Changes

- 51cf57a: `readAuditSaves` reads the change log a page of saves at a time: everything one transaction wrote is one save, and it is never split between two pages. It takes the filters of `readAuditLog`, a table order and naming rules that say what a save did, and filters on that name. `isAuditSavesCursor` checks a cursor that comes from an address.

### Patch Changes

- Updated dependencies [89c0eb7]
- Updated dependencies [e8beb03]
  - @lcabrera/utils@0.8.0
  - @lcabrera/api@0.7.1

## 0.24.0

### Minor Changes

- d1b722e: `readAuditLog` reads the change log a page at a time, inside the current tenant. Filter by table, row, parent row, person, kind of actor, action, dates or transaction. Every entry has its changes as `{ column, before, after, isRedacted }`, whichever action it was, and `nextCursor` reads on without skipping or repeating entries that share a time.
- 8c0dff0: `planAuditRevert` works out how to undo a change from the change log. Give it one entry or one transaction and the tables that may go back, and it answers the updates, deletes and inserts that put the rows back, in order, or the reason it cannot be done. It locks the rows and writes nothing: your app checks the values and writes them, so the undo is logged and can be undone too.

## 0.23.0

### Minor Changes

- 84af891: Add `canActOn`: whether someone may disable, remove or give a new password to another person, by the roles that person holds.

  Check your app if it took 0.22.0. Since that version, `loadUserPermissions` answers no owner rights for an owner whose membership is invited or disabled. That is right for what a person may do. If you read another person's permissions with it to decide who may act on them, those owners are no longer protected: someone who only manages people could give an invited owner a new password and sign in as them. Replace that check with `canActOn({ granter, membersTable, schema, tx, userId })`.

## 0.22.0

### Minor Changes

- 6cc806f: **Breaking:** `loadUserPermissions` takes a required `membersTable`, and the owner role counts only while the person's membership is `active`. An invited or disabled person with that role now gets `isOwner: false` and none of the owner's keys, which is what `isLastOwner` already said of them. Other roles are read as before.

  What an app must change:

  1. Add `membersTable` to every `loadUserPermissions` call, with the table you pass to `isLastOwner`:

     ```ts
     loadUserPermissions({
       membersTable: 'memberships',
       schema: 'app',
       tx,
       userId,
     });
     ```

  2. Check that the app role may `SELECT` from that table. It may if the table is in the `tables` of `toAppRoleSql`.
  3. Set the membership to `active` when a person accepts their invitation. Until then an invited owner has no owner rights.

## 0.21.0

### Minor Changes

- cdaf8d0: `RowValues<TRow>` in `db/db.types` turns the type of a row you read into the type of the values you write: a nullable column becomes optional and takes `undefined` in place of `null`. The README now also states what `insertRow` and `updateRows` already did with `undefined`: they write NULL, while a key you leave out is not written.

### Patch Changes

- 4d192e4: The tarball no longer carries `dist/testing/`, or the copy of vitest and the packages it pulls in under `dist/node_modules/` that came with it. No `exports` entry reached any of it. The package's own test support is now left out of the build, as it already was out of the shipped source.

## 0.20.0

### Minor Changes

- 59cf866: A login log in a table of your own. `recordLoginEvent` stores one row per login attempt or logout: one of the outcomes `success`, `wrong_password`, `unknown_email`, `disabled`, `rate_limited`, `busy` and `logout`, with an optional person, email, address, browser and tenant, and the time set by the database clock. For `unknown_email` it keeps no email, since that text may be a password typed into the wrong field, and it refuses a `userId`. `deleteOldLoginEvents` removes the rows older than a number of days, 90 by default, by the database clock, and answers how many it removed. The README documents the table to create, and `LOGIN_OUTCOMES` and `LOGIN_EVENT_RETENTION_DAYS` come from `login-events/login-events.constants`.
- a66dba3: Add `startLoginSession` (`sessions/start-login-session.util`), which runs a whole login
  in one call: it asks each rate limit, looks the user up through a `findUser` you pass,
  checks the secret with `isLoginSecretValid`, deletes expired sessions, locks and
  re-checks the user through a `lockUser` you pass, and creates the session. It answers
  `started` with the token, `refused`, `busy` when the line of checks is full, or
  `limited` with `retryAfterSeconds`. Every answer but `limited` carries the user
  `findUser` answered. It gives the attempt back to every limit after `started` and
  `busy`. It throws a `RangeError` or an `Error` for a bad option before any
  limit counts the attempt.

  Add `combineRateLimits` (`rate-limit/combine-rate-limits.util`), which asks several
  limiters in order as one: it stops at the first that refuses and gives back what the
  earlier ones counted, or allows the attempt with one `giveBack` for all of them. The
  types `RateLimiter`, `RateLimitCheck` and `LoginUser` are new. No existing function
  changes.

- 89ce14e: Adds the checks a request makes against what a person may do, under `@lcabrera/server/permissions/*`.

  - `loadUserPermissions({ schema, tx, userId })` reads, in one statement, the keys a person's roles grant in the transaction's tenant and answers them as a sorted `ReadonlySet` that also carries `isOwner`. The owner holds every key that is not retired. A retired key is never answered. A wider key covers its own key for every action, so `update_notes` also answers `update_own_notes`. The read keeps to the tenant in `app.tenant_id` through a condition of its own as well as the policy, so a role that bypasses row-level security still sees one tenant, and with no tenant set it answers an empty set.
  - `hasPermission({ key, permissions })` answers whether the set holds a key. A key outside the set's key union does not compile.
  - `canGrant({ granter, isSystemRole, permissions })` answers whether the granter may add those keys to a role or give a role holding them. The granter must hold every key, and only an owner may grant the system role.
  - `isLastOwner({ membersTable, schema, tx, userId })` locks the tenant's active owner rows with `SELECT … FOR UPDATE` and answers whether the person is the only active owner. Call it before taking away an owner role, disabling a membership or changing its status, in the same transaction, and two such changes that run at once leave one owner.
  - `toOwnFilters({ action, permissions, resource, rule, userId })` answers no filter for the wider key, the filters of the resource's own rule for the own key, or `{ allowed: false }`. The filters go into a list and its count alike. A rule names the column that holds the person's user id, on the read's table or one of its joins, or a column and the values that mark a row as the person's. Nothing defaults to a column the caller did not name.

  `permissions.types` adds `PermissionSet`, `OwnRule` and `OwnFilters`.

- 8a24367: Adds two helpers for an app's own tests, under `@lcabrera/server/test-helpers/*`. Each one runs every check, then throws one `Error` that lists every failure, and neither imports a test runner.

  - `assertTenantIsolation({ appRole, schema, seed, tables, tenantId, tenants, userId })` creates a second tenant, runs `seed` in it as the app role, and checks each of `tables` from the first tenant: row-level security is enabled and forced, a read of the second tenant's rows finds none, an update or a delete of them changes none, and an insert naming the second tenant is refused with `42501`. It calls `login_memberships` and `login_temporary_passwords` with `userId` and expects none of the second tenant's rows back. Then, on the same connection, which had a tenant in the transaction before, it reads and inserts with no tenant set, which a policy without `NULLIF` fails with `22P02`. Both transactions are rolled back, so the second tenant and the seed's rows are gone afterwards. It connects through the package's pool, as a role that may insert a tenant row and `SET ROLE` to `appRole`.
  - `assertRoutesRefused({ handler, headers, open, paths })` sends each path as a `GET` through a request handler `(request) => Response | Promise<Response>` with `headers`, such as the session of a person who holds no permission, and expects `403` from every path not in `open` and anything else from an open one. It throws a `RangeError` before any request for an empty `paths`, or for an `open` path that `paths` does not list.

### Patch Changes

- @lcabrera/api@0.7.0
  - @lcabrera/utils@0.7.0

## 0.19.0

### Minor Changes

- f97fa1b: A date filter now selects whole calendar days. `toDateQueryFilters`, and with it `toQueryFilters` and every read of `createTablePageReader`, maps each operator to `>=` and `<` bounds on the start of a day: `equals` keeps the day, `after` starts at the next day, `before` ends before the day, and `between` keeps both of its days. Before, the bounds were the bare dates, which Postgres casts to midnight. On a `timestamptz` column that made `equals` keep only rows at exactly midnight, `between` drop every time on its last day after midnight, and `after` keep the day itself. A `date` column selects the same rows as before. A value that does not begin with a real `YYYY-MM-DD` date is compared as it is.

  `onOrAfter` and `onOrBefore` are new: from the start of the day, and up to the end of the day.

  A day starts at midnight in the database session's time zone. The new `timeZones` option of `createTablePageReader`, `createGroupDetailReads`, `createTableLoaderReads`, `parseTablePageParams` and `toQueryFilters` names an IANA zone per column, and that column's days then start at midnight there, whatever the session's zone. `toDateQueryFilters` takes the same as `timeZone`.

  `createTablePageReader` checks `timeZones` when it is created. Its keys are typed as the columns of the row type, and a key outside `target.allowedColumns`, a zone the runtime does not know, or a numeric offset such as `+01:00`, throws a `RangeError` that names the column and the zone. Only zone names such as `Etc/GMT-1` or `Europe/Madrid` are accepted, because Postgres reads an offset's sign as UTC+1 in a timestamp and as UTC−1 in `AT TIME ZONE`. `createGroupDetailReads` throws the same way for an unknown zone or an offset. It is not given the table's columns, so it does not check the keys.

- f97fa1b: A period group on a `timestamptz` column now runs in the column's zone from `timeZones`. Before, `createTablePageReader` truncated every such group in UTC whatever `timeZones` said, so a day group could count rows that a date filter on the same day put on the next day, and opening the group showed different rows from the ones it counted. Now the grouped read truncates in the zone, the group's label is the period in the zone, and opening a group reads from its start up to the next period's midnight in the zone. A day that is an hour short or long across a daylight-saving change keeps all of its rows. A `date` or `timestamp` column, and a column left out of `timeZones`, group as before.

  A grouped descriptor takes `timeZones`, keyed like `periods`, and binds each zone as a parameter of `date_trunc`. A key with a zone takes the leading parameters, ahead of the aggregate and `WHERE` values; without `timeZones` the SQL is unchanged. `GroupKeyTruncation` carries the key's `timeZone`, and `toGroupKeyTruncations` takes `timeZones` to set it.

### Patch Changes

- Updated dependencies [f97fa1b]
  - @lcabrera/api@0.7.0

## 0.18.1

### Patch Changes

- Updated dependencies [e7800f8]
  - @lcabrera/utils@0.7.0
  - @lcabrera/api@0.6.5

## 0.18.0

### Minor Changes

- 47cd0eb: A table-page reader can run in a caller's transaction. `createTablePageReader` now also returns `inTransaction({ tx })`, which gives back the reader's functions bound to `tx`: `selectPage` (rows, count and the grouped page), `resolvePageRead`, `resolveGroupRead`, `resolveGroupRestriction`, `selectGroupingCapabilities`, `selectGroupKeyTruncations`, `deleteRow`, `pageLoader` and `source`. Each runs every query it issues on `tx`, so with the `tx` of a `withTenant` transaction a table with forced row-level security answers with that tenant's rows. The bound functions keep their signatures, so `createRowDeleteAction`, `createTablePageLoader` and the route loader's `source` take them unchanged. Bound to a `tx`, a page's row read and count run one after the other, because one client runs one query at a time. A grouped read now also asks for its joined sources' grouping capabilities one at a time on its connection, where it used to send them to that one client at once. The functions the reader returns directly still run on the pool, as before. The README notes that a view used as a target under row-level security must be created `WITH (security_invoker = true)`.

### Patch Changes

- 47cd0eb: `selectGroupedRows` asks for the grouping capabilities of a read's joined sources one at a time. A grouped read runs on one client, its own transaction or the caller's `tx`, and it used to send those lookups to that client at once. pg queues a query sent to a client that is already running one, and warns that its next major version refuses it.

## 0.17.0

### Minor Changes

- 0402b8f: Adds `toRolesSchemaSql({ appRole, membersTable, schema })` at `@lcabrera/server/permissions/to-roles-schema-sql.util`. It returns the migration text for `permissions`, `roles`, `role_permissions` and `user_roles`: tenant-first composite keys and foreign keys, row-level security forced on the three tenant tables, `SELECT` only on `permissions` for the app role, the change-log triggers, and a `roles_log` view that reads the change log with the querying role's rights. `owner` is each tenant's one system role. A trigger refuses deleting it, changing its key, setting or clearing `is_system`, and giving it rows in `role_permissions`. Constraints refuse a second system role and a role key that is not snake_case. Its name and description may still change. Run it after `toAppRoleSql`, `toAuditLogTableSql` and `toAuditFunctionSql`.

  Adds `seedTenantRoles({ roles, schema, tenantId, tx, owner })` at `@lcabrera/server/permissions/seed-tenant-roles.util`. It writes a tenant's `owner` role with no permission rows, then each starting role with its keys, and returns the sorted keys of the roles it created. A role the tenant already has is left untouched, so a second run changes nothing. It works in the transaction that creates a tenant and from the migrate step, for every tenant that exists. `permissions.types` adds `StartingRole` and `RoleLabel`.

  The README now generates the four tables instead of listing their SQL, and documents the seed. After the first bootstrap, only `syncPermissions` adds or retires a permission key, never a migration.

## 0.16.0

### Minor Changes

- 8aa8716: A login session can carry a scope and a tenant. `createSession` takes an optional `scope`, a non-empty text that limits the session to one purpose, and an optional `tenantId`, a uuid that binds it to one tenant. Each is stored only when given, and an empty `scope` or a `tenantId` that is not a uuid throws a `RangeError` before any query. `findSession` now answers `{ userId, expiresAt, scope, tenantId }`, with `null` for a session made without them.

  A session table made before this release needs no migration. `findSession` answers `scope: null` and `tenantId: null` for a table without those columns, and `createSession` writes the same statement as before when neither is passed. Passing one to a table without its column throws a typed error rather than dropping it. The README shows the two columns, `scope text CHECK (scope <> '')` and `tenant_id uuid`, and the `ALTER TABLE` that adds them.

  `endUserSessions` takes an optional `tenantId` and then ends the user's sessions in that tenant only, keeping those in any other tenant and those with no tenant.

- 8a1e122: Adds temporary passwords under `@lcabrera/server/temporary-passwords/*`: a password that works once and expires, kept in a tenant table the app creates from the SQL in the README.

  - `generateTemporaryPassword` makes two random words and four random digits, such as `amber-tundra-4821`. The word list and the digit count are options. The default list is lower-case English with no `i`, `l` or `o` and no accents.
  - `createTemporaryPassword` stores only the `hashSecret` hash and answers the password once, with an end the database clock sets 48 hours on unless `lifetimeSeconds` says otherwise.
  - `findTemporaryPassword` reads one person's 3 newest rows through `login_temporary_passwords` and checks the password with `isLoginSecretValid`. It always runs 3 checks, one after another, so a lookup takes one place in the login queue and its time shows neither the row count nor the match.
  - `countTemporaryPasswordFailure` counts a wrong try in one `UPDATE` that stops at 5, so tries sent at the same time cannot pass the cap.
  - `consumeTemporaryPassword` uses a password up in one `UPDATE` that needs it unused, under 5 wrong tries and unexpired by `statement_timestamp()`, so only one call ever gets `true`.

## 0.15.0

### Minor Changes

- cd4ac19: Adds `@lcabrera/server/permissions/*`, for permission keys declared in code. `definePermissions({ resource: actions })` makes one `action_resource` key per pair, keeps the resource and action beside each key, and types the keys so `PermissionOf<typeof PERMISSIONS>` is their union and a mistyped key does not compile. It throws a `RangeError` for a part that is not snake_case and for two pairs that make the same key.

  `syncPermissions({ permissions, schema, tx })` writes the declaration to a `permissions` table in the migrate step. It inserts new keys, leaves current ones untouched, clears `retired_at` on a key that returns, sets `retired_at` on a key no longer declared, and returns the sorted keys it added, retired and updated. It acts as the `system` actor for the rest of the transaction. Without `tx` it opens its own transaction.

  The README documents the SQL for `permissions`, `roles` (with `is_system`), `role_permissions` and `user_roles`: tenant-first composite keys and foreign keys, row-level security on the three tenant tables, the change-log triggers, the grants, and how each tenant gets its `owner` system role.

### Patch Changes

- Updated dependencies [9708340]
  - @lcabrera/utils@0.6.0
  - @lcabrera/api@0.6.4

## 0.14.0

### Minor Changes

- 4b66739: Back up and restore a Postgres database and the folders beside it, from code through `@lcabrera/server/backup/*` or from the new `lcabrera-backup` command, which reads the same options from a JSON file. Each backup is a folder named by its UTC time, holding the dump and a copy of each configured folder. A dump is trusted only when it ends with pg_dump's completion line; one that does not is rejected and its folder removed. Old backups are pruned by count or by age, never the one just made. A restore asks for a confirmation word unless `--yes` or `isConfirmed` is given, saves the current state as a backup first, then restores the folders and the database. Hooks run before and after a backup and a restore. `pg_dump` and `psql` run locally or in a `docker compose` service, as argument lists with no shell, and the connection is read from environment variables you name, so the password never reaches a command line.

  The package now declares `engines.node` as `>=26`, which a strict installer enforces; the README said Node 20 before.

## 0.13.0

### Minor Changes

- dad8dbd: `@lcabrera/server/audit/*` returns the SQL for a change log in Postgres 18, for an app to paste into its migrations:

  - `toAuditLogTableSql`, the `audit_log` table with the tenant policy, on which the app role gets `SELECT` only: it can read the log but not write it, and only the trigger appends;
  - `toAuditFunctionSql`, `audit_row()`, the one `SECURITY DEFINER` trigger function every audited table shares;
  - `toAuditTriggerSql({ schema, table, key, ignore, redact })`, the two triggers that put one table in the log.

  The trigger sets `created_at` and `created_by` on insert and `updated_at` and `updated_by` on every write, and keeps the old `created_*` values on update. Each insert, update and delete appends one row: the key as JSON, the new row, the changed columns as `[old, new]`, or the old row, with the actor, the tenant and `pg_current_xact_id()`. An update that changes only ignored columns, which always include `updated_at` and `updated_by`, writes no log row. A redacted column is logged as changed, or present in a snapshot, with no value. The actor comes from `app.actor_id` and `app.actor_kind`: a missing or empty setting is logged as kind `system` with no actor id, and the write still succeeds. A table without a `tenant_id` column is logged under the transaction's `app.tenant_id`, or under no tenant, a row only a role that bypasses row-level security can read.

### Patch Changes

- @lcabrera/api@0.6.3
  - @lcabrera/utils@0.5.1

## 0.12.0

### Minor Changes

- 77f8159: Run a transaction as an actor and a tenant. `withTenant({ tenantId, run })` opens a transaction with `app.tenant_id` set, and `withActor({ actor, tenantId, run })` sets `app.actor_id` and `app.actor_kind` as well, for row-level security policies and change-log triggers to read. `setActor({ tx, actor, tenantId })` does the same on a transaction you already hold, and throws rather than switch a transaction that already runs for another tenant. Every setting goes through `set_config(…, true)` with bound parameters, so it ends with its transaction and a pooled connection returns to the pool with no tenant and no actor, after a commit, a rollback or an aborted transaction. A missing or non-uuid `tenantId`, an actor kind other than `user`, `visitor`, `script` or `system`, or a `user` id that is not a uuid throws a `RangeError` before a connection is borrowed. An actor id is sent as text.

  `resolveTenant({ env, schema, table })` is the single-tenant form: it reads `TENANT_KEY` and returns the `id` of the row of your tenants table whose `key` equals it, failing with a message when the variable is unset or no row has the key. Call it once at startup. `readTenantKey` in `db/env.schema` reads the variable alone; `readEnvConfig` does not include it, so the pool never requires it. `Actor` and `ActorKind` are exported from `db/db.types`.

- 0c98fb5: `@lcabrera/server/tenancy/*` returns the SQL that keeps tenants apart in one Postgres 18 database, for an app to paste into its migrations:

  - `TENANT_ID_COLUMN_SQL`, a `tenant_id` column that defaults to the tenant of the transaction;
  - `toRowSecuritySql`, which enables and forces row-level security with one policy for reads and writes;
  - `toAppRoleSql`, a role without superuser or `BYPASSRLS` that may run no function in the schema until one is granted, with DML on the named tables only;
  - `toLoginMembershipsSql` and `toLoginTemporaryPasswordsSql`, the two `SECURITY DEFINER` functions a login needs before it knows the tenant;
  - `POSTGRES_VERSION_GUARD_SQL`, which stops a migration on a server older than 18.

  The tenant comes from the setting `app.tenant_id`. On a pooled connection that had a tenant in an earlier transaction the setting reads back as `''`, so the column default and the policy read `''` as no tenant: a read then finds no rows and an insert is refused, where `''::uuid` would have thrown. Paste the text instead of calling the generators while migrating, because their output can change between versions and an applied migration must not.

### Patch Changes

- @lcabrera/api@0.6.3
  - @lcabrera/utils@0.5.1

## 0.11.1

### Patch Changes

- 2267bbb: `PersistenceError` and `toGroupKeyTruncations` take their fallbacks for an omitted `message` or `periods` as default parameters instead of `??`. Both inputs are typed without `null`, so nothing changes at runtime.
- Updated dependencies [2267bbb]
- Updated dependencies [2267bbb]
  - @lcabrera/api@0.6.3
  - @lcabrera/utils@0.5.1

## 0.11.0

### Minor Changes

- 9d01452: Adds what a login needs besides the stored hash. `rate-limit/create-rate-limiter.util` counts attempts per key in a sliding window, with `retryAfterSeconds`, `giveBack`, an optional total limit and a store interface; its counts live in the memory of one process by default. `rate-limit/get-client-address.util` reads the visitor's address from `X-Forwarded-For`, counting your own proxies from the right. `crypto/is-login-secret-valid.util` checks a secret without blocking the process, accepts every hash `hashSecret` made, and does the same scrypt work when the account does not exist. Its waiting line is bounded, and a full one rejects with `LoginQueueFullError` from `errors/login-queue-full.error`. `isSecretHashValid` now answers `false` when untyped code passes `null` or `undefined` as the hash, where it used to throw a `TypeError`; its types do not change.
- 6888a9a: Adds login sessions the server can end, kept in a Postgres table of your own. `sessions/create-session.util` gives out a random token and stores only its SHA-256 hash. `sessions/find-session.util` answers the user id and the end of the session, or `undefined` for a missing, malformed, unknown or expired token; it throws when the database fails. `sessions/end-session.util` and `sessions/end-user-sessions.util` end one session or all of a user, and `sessions/delete-expired-sessions.util` removes old rows. The database clock decides when a session ends, and every function takes an optional `tx`. `sessions/sessions.types` has the types for a wrapper of your own. The README has the SQL for the table and a complete login example.

### Patch Changes

- Updated dependencies [ea41593]
- Updated dependencies [83fc171]
  - @lcabrera/utils@0.5.0
  - @lcabrera/api@0.6.2

## 0.10.0

### Minor Changes

- 5156280: Three optional members whose type allowed `undefined` now accept only defined values: `NavbarLinkConfig['variant']` and `Sorting['direction']` (reached through `SortingState`) in `@lcabrera/ui`, and `TableLoaderPageArgs['totalsPlacement']` in `@lcabrera/server`. The defined values each member accepts are unchanged. A consumer compiling with `exactOptionalPropertyTypes` can no longer pass an explicit `undefined` to any of them. Leave the member out instead.

### Patch Changes

- @lcabrera/api@0.6.1
  - @lcabrera/utils@0.4.0

## 0.9.1

### Patch Changes

- Updated dependencies [dd2e715]
  - @lcabrera/utils@0.4.0
  - @lcabrera/api@0.6.1

## 0.9.0

### Minor Changes

- 8adcd2c: The column filters a paginated read carries in its `filter` param now have a declared shape, and a server refuses a payload that does not match it.

  `@lcabrera/api` adds two subpaths. `@lcabrera/api/filters/filters.types` declares `ColumnFilter` and its members, `ColumnFilters` and `ColumnFiltersParse`. `@lcabrera/api/filters/parse-column-filters.util` exports `parseColumnFilters(params)`. It returns `{ kind: 'parsed', filters }` for an absent or well-formed param. It returns `{ kind: 'refused', reason: 'unreadable' }` when the param is not a JSON object, and `{ kind: 'refused', reason: 'invalid-filter', column }` when one entry is not a filter of a known shape. It never throws.

  Breaking for callers:

  - `PaginatedQuery.filter` is `ColumnFilters` instead of `unknown`. A value that is not a record of column filters no longer compiles.
  - `parseTablePageParams` in `@lcabrera/server` returns `{ kind: 'parsed', params }` or `{ kind: 'refused', message, reason }` instead of the params. Read `params` after checking `kind`.
  - A `filter` param that is not JSON, is not an object, or holds an entry of no known shape was read as "no filters", and the endpoint returned every row. `resolvePageRead` now returns a refusal, and `createTablePageLoader` answers it with an empty page carrying the refusal message.

  `@lcabrera/server/filters/filters.types` re-exports the filter types from `@lcabrera/api` under the same names, so imports from it keep working.

  `@lcabrera/utils` adds two guards: `isFiniteNumber` (`@lcabrera/utils/guards/is-finite-number.util`) narrows a value to a number that is not `NaN` or infinite, and `isStringList` (`@lcabrera/utils/guards/is-string-list.util`) narrows a value to an array whose every member is a string.

- 674fbf2: A grid connects to a Postgres table by naming it.

  `@lcabrera/server`:

  - `createTablePageReader` needs only `primaryKey` and `target` (schema, table, columns). `defaultLimit`, `fallbackSort`, `groupMaxRows` and `maxLimit` are now optional, defaulting to 50 rows, the primary key ascending, 5000 grouped rows and a 1000-row ceiling. A new optional `pagePath` names where the page route is mounted.
  - The reader also returns `pageLoader`, the `({ request }) => Response` handler for that page route, and `source`, the description of the table that `@lcabrera/ui`'s `createTableRouteLoader` takes.
  - `table-page/to-refused-table-page.util` is exported, for a handler that calls `parseTablePageParams` itself.
  - `createTablePageLoader`'s `resolvePageRead` and `createTableLoaderReads`'s `reader.selectGroupingCapabilities` are now typed by the new `TablePageReadResolution` and `TableGroupingCapabilities` types instead of through `TablePageReader`. They accept the same values.

  `@lcabrera/ui`:

  - `createTableRouteLoader` takes `source` in place of `fetchPage`, `tableName`, `schemaName` and `resolveGroupingCapabilities`. The source's capabilities go into `metaState` under the route's own `meta`, and its `pagePath` becomes `metaState.pagePath`. Passing both `source` and `fetchPage` is a type error. A loader that passes `fetchPage` is unchanged.
  - `TableRouteView`'s `fetchPage` prop and `useTableRoutePage`'s `fetchPage` argument are optional. Without them, the next page is fetched from `metaState.pagePath`. If there is no path either, `onLoadMore` is `undefined` and the grid shows one page. Code that calls `useTableRoutePage(...).onLoadMore` directly now has to handle `undefined`.
  - `TableMetaState` gains an optional `pagePath`.

- 6a9a595: `toSerializableDbError` writes a `grouping-refused` body from a fixed sentence per reason, and no longer echoes a column the read does not list.

  A `GroupingRefusedError` with reason `unknown-column` or `duplicate-keys` can name a column taken straight from the request, before the allow-list has accepted it, and its body used to repeat that column in `message` and `column`. Every `grouping-refused` body now carries a fixed sentence for its `reason` instead of the error's message, the same way a `query-refused` body is written. `column` is kept only for the reasons raised after the allow-list accepted the column (`aggregate-not-legal`, `column-axis-too-wide`, `column-not-groupable`, `estimate-too-large`), and `estimatedRows` is kept wherever the error carries it. The error on the server keeps its message, `column` and `cause` for the log.

  Breaking for callers:

  - The `message` of every `grouping-refused` body changed. A client that matched its text, or showed the numbers in it, now gets a fixed sentence; the bound is still on `estimatedRows`.
  - An `unknown-column` or `duplicate-keys` body no longer has `column`.

  `SerializableDbError` is unchanged.

- 4a3a5ac: A read built by `buildReadQuery` can now join further tables and filter a grouped result.

  **Joins.** A row, count or grouped descriptor takes `joins`: each entry names the referencing columns of a foreign key (`foreignKey`) on the base target or on an earlier join (`source`), an `alias`, `kind: 'inner' | 'left'`, and its own `allowedColumns`. The target table and the `ON` clause come from the descriptor's `relations` map, which the new `@lcabrera/server/db/get-foreign-key-relations.util` reads from the catalogue; `selectRows`, `getRowsCount` and `selectGroupedRows` read it themselves when a descriptor joins and carries none. Only the many-to-one direction is offered, so a join adds columns to a row and never repeats one. Once a read joins, its base `allowedColumns` is required on every shape. A joined column is written `{ column, source }`, is checked against that join's own list, and comes back named `<alias>.<column>`; a join whose projected alias would pass Postgres's 63-byte identifier limit is refused. A keyset cursor's `uniqueColumn` must stay a base-target column. A grouped read over a join keys `capabilities` and `periods` by the projected name.

  **Group filters.** A grouped descriptor takes `groupFilters`, each `{ aggregateAlias, operator, value }` (or `{ aggregateAlias, operator }` for the null tests), which become `HAVING` over that aggregate's own expression with the value as a parameter. They are accepted only with `grouping: 'flat'` and no `columnAxis`, and refused otherwise.

  **Refusals.** Every join and group-filter refusal throws `QueryRefusedError`, and `QueryRefusalReason` gains a reason for each: `join-allowlist-missing`, `join-relations-missing`, `join-not-declared`, `join-ambiguous`, `join-kind-unsupported`, `join-alias-taken`, `join-source-unknown`, `keyset-unique-column-joined`, `projected-alias-too-long`, `group-filter-grouping-unsupported`, `group-filter-column-axis`, `group-filter-alias-unknown` and `group-filter-operator-unsupported`. `toSerializableDbError` turns each one into `query-refused`, with a fixed sentence that names no table, column or alias. A client that switches over `QueryRefusalReason` exhaustively has new cases to handle.

  The type surface widens: `ColumnReference` is `string | { column, source }` and is accepted in `fields`, `filters`, `sort`, a count's `column`, and the grouped `keys`, aggregate columns, column axis and sort keys. `QueryFilter` and `QuerySort` take it as an optional type parameter that defaults to `string`, so existing code that names them keeps compiling. Code that reads a column back off a descriptor (`GroupAggregate.column`, `GroupQueryDescriptor.keys`, `ColumnAxis.key`, a `GroupSort` key, `SelectQueryDescriptor.fields`, a count's `column`) now gets `ColumnReference` and has to handle the object form, whose row comes back under `<alias>.<column>`. A descriptor without `joins` or `groupFilters` builds the same SQL as before.

- 7d4b89a: `mapDbError` now returns a `QueryRefusedError`, or any subclass such as `GroupingRefusedError`, unchanged. Before, it wrapped a refusal in a `PersistenceError`, so a refusal that reached a `catch` calling `mapDbError` serialised as a database failure, `{ kind: 'db-failed' }`, instead of `query-refused` or `grouping-refused`.

  Breaking for callers:

  - The return type of `mapDbError` is now `PersistenceError | QueryRefusedError`. Code that reads `fields` on the result directly must narrow with `instanceof PersistenceError` first.
  - A refusal passed to `mapDbError` is no longer `instanceof PersistenceError`. Code that relied on the wrapping now receives the refusal itself.

- 6740c78: A column outside `allowedColumns`, or a keyset cursor that does not match its sort, is now refused with a typed error instead of a plain `Error`.

  `@lcabrera/server/errors/query-refused.error` exports `QueryRefusedError`, the base class of every refusal this package raises. It is not a `PersistenceError`: nothing reached the database. It carries `reason`, `column` when the refusal is about one column, and `cause`. Its `reason` is typed `GroupingRefusalReason | QueryRefusalReason`, so a `switch` after `instanceof QueryRefusedError` sees every reason a refusal can carry. When the package throws it directly, `reason` is one of the `QueryRefusalReason` values in `errors/errors.types` (`column-not-allowed`, `keyset-sort-missing`, `keyset-cursor-mismatch`, `keyset-sort-not-unique`, `keyset-unique-value-missing`). Its message is unchanged.

  `GroupingRefusedError` now extends `QueryRefusedError` and narrows `reason` to `GroupingRefusalReason`. Its constructor, fields, `name` and serialised kind are unchanged, so `instanceof QueryRefusedError` catches every refusal. To handle a grouping refusal differently, check `GroupingRefusedError` first.

  `toSerializableDbError` maps a direct refusal to `{ kind: 'query-refused', reason, message }`. The message is a fixed sentence for each reason and does not name the column, so an edge can answer it with a 4xx without echoing request text.

  Breaking for callers:

  - `SerializableDbError` has a new member, `query-refused`. A `switch` over `kind` that handles every member must handle it.
  - These refusals serialised as `{ kind: 'unexpected' }` before. Code that relied on that now receives `query-refused`.

- 522a41a: `@lcabrera/server/db/query-builder/build-read-query.util` exports `buildReadQuery`, the one entry point for building a read. Its single descriptor takes fields, filters, sort, `limit`/`offset` or a keyset `cursor`, and `distinct`. Add `count: true` to build the matching count, or `aggregates`, `grouping`, `keys` and the other grouped-read fields to build a `GROUPING SETS` read. The return type follows the descriptor: a grouped read returns `BuiltGroupQuery`, with the keys and masks its rows are decoded by, and every other read returns `BuiltQuery`. Identifier validation, `allowedColumns` and the grouping refusals run as they did before.

  `buildSelectQuery`, `buildDistinctQuery`, `buildCountQuery` and `buildGroupQuery` are deprecated. They are still exported from their old subpaths and return the same SQL as before, including for a descriptor that also carries `count` or `grouping`: each builds only the shape it always built, and does not dispatch the way `buildReadQuery` does. Their declared signatures now take the descriptor as one parameter rather than destructuring it, and the types they accept and return are unchanged. To migrate, call `buildReadQuery` with the same descriptor: add `distinct: true` where you used `buildDistinctQuery`, and `count: true` where you used `buildCountQuery`.

### Patch Changes

- 894e2f2: The README now shows how to serve an HTTP API with this package and `@lcabrera/utils` alone: a pool, a paginated read and an insert behind one `Request` to `Response` handler, a `node:http` server for it, and the error contract that keeps driver text out of every response. It also lists the `table-page` subpaths and the `query-canceled`, `grouping-refused` and `to-serializable-db-error` error exports, which the export tables were missing.
- f6b8275: `getPool` now attaches an `error` listener to the pool it creates, so a connection that fails while idle in the pool no longer stops the process with an unhandled `error` event. The pool drops the connection and the next query opens a new one.

  While no other listener is attached, the failure is reported through `process.emitWarning` with code `LCABRERA_SERVER_POOL_IDLE_ERROR`. A listener added with `getPool().on('error', …)` still receives the error, and the warning is skipped.

- Updated dependencies [8adcd2c]
- Updated dependencies [05f2b74]
  - @lcabrera/api@0.6.0
  - @lcabrera/utils@0.3.0

## 0.8.2

### Patch Changes

- 1369e4c: `@lcabrera/server` now declares `zod` at `^4.6.7`, and `@lcabrera/eslint-plugin` declares `@typescript-eslint/utils` at `^8.71.2`. In a repository it writes, `@lcabrera/devkit` now pins Node 26.12.0 in `.node-version` and pnpm 12.14.0 in the root manifest's `packageManager`, and the CI workflow `init` writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.21.2 commit.
- 4bf2cc6: `createTablePageLoader`, and the distinct-value estimate that `resolveColumnCapability` reads from the catalog, now choose between their two branches inside a single call. Both return the same results for every input as before.
- Updated dependencies [4bf2cc6]
  - @lcabrera/utils@0.2.3
  - @lcabrera/api@0.5.1

## 0.8.1

### Patch Changes

- 0ae748a: `@lcabrera/server` now declares `pg` at `^8.23.1`, and `@lcabrera/eslint-plugin` declares `@typescript-eslint/utils` at `^8.71.0`. `@lcabrera/devkit` pins pnpm 12.9.1 in the `packageManager` of the repository it writes, and the `full` rung's app declares `pg` at `^8.23.1`.
- @lcabrera/api@0.5.0
  - @lcabrera/utils@0.2.2

## 0.8.0

### Minor Changes

- 955f68d: Adds `table-page/create-table-loader-reads.util`. `createTableLoaderReads({ limit, reader })` returns the `fetchPage` and `resolveGroupingCapabilities` of the page a table opens on, from a reader built by `createTablePageReader`. `fetchPage` takes the view's `effectiveSorting`, `filters`, `grouping` and `totalsPlacement`, and reads the first `limit` rows with their total: the sort rules that name a direction become the ORDER BY, the filters become the WHERE, and a grouping with keys switches to the grouped read. Spread the result into a table route loader instead of mapping the view state to a read by hand.
- f9bc801: Adds `table-page/*`, the pieces that serve a database-backed table page.
  Declare the table once with `createTablePageReader({ target, primaryKey,
  fallbackSort, defaultLimit, maxLimit, groupMaxRows })` and it returns the read
  functions bound to that table:

  - `selectPage` clamps the page window and the ORDER BY length, reads rows plus
    an optional total, seeks past a keyset cursor when the sort ends on the
    primary key and uses the offset otherwise, and switches to a grouped read
    when the grouping names a key. A grouping refusal comes back as a
    serializable `error` on the page rather than a thrown class.
  - `resolvePageRead` parses a request's `limit`/`skip`/`cursor`/`filter`/`sort`
    search params and scopes the read to a drill-down group when one is named.
  - `resolveGroupRead`, `resolveGroupRestriction`, `selectGroupingCapabilities`,
    `selectGroupKeyTruncations` and `deleteRow` are bound to the same table.
    `deleteRow` takes the primary key column's type: name the row and the key
    as type arguments, `createTablePageReader<Row, 'id'>(…)`.
  - `ignoredSortColumns` is dropped from every read the reader resolves, the
    page params and a group-detail read alike.

  Three factories wrap those functions into request handlers that take
  `{ request }`: `createTablePageLoader` answers with the page as JSON,
  `createGroupDetailReads` returns the `fetchPage` and `resolveLockedFilters` of
  a page that opens one group's rows, and `createRowDeleteAction` deletes the row
  a `{ intent: 'delete', id }` form names, answering 400 for any other intent or
  an id its `parseId` refuses. `toIntegerRowId` is that `parseId` for an integer
  key. `parseTablePageParams` and `toKeysetCursor` are exported for a caller that
  composes its own read.

  The package now declares `@lcabrera/utils` as a dependency.

### Patch Changes

- Updated dependencies [955f68d]
- Updated dependencies [f9bc801]
  - @lcabrera/api@0.5.0

## 0.7.1

### Patch Changes

- 827c977: `@lcabrera/server` now declares `zod` at `^4.6.5`, and `@lcabrera/eslint-plugin`
  declares `@typescript-eslint/utils` at `^8.70.1`. `@lcabrera/devkit` pins Node
  26.10.0 in the `.node-version` it writes into a new repository, and the CI
  workflow it writes sets up Vite+ with `voidzero-dev/setup-vp` at the v1.21.1
  commit.
  - @lcabrera/api@0.4.2

## 0.7.0

### Minor Changes

- 29c562b: A grouped read can name a column axis: distinct values become `FILTER`
  aggregates, the ceiling comes from the caller, and a set past that ceiling is
  refused as `column-axis-too-wide`. A `countDistinct` that expansion would emit
  more than once is refused.
- 557c8a1: A grouped read can name a column axis on the grouping envelope. Derived
  columns use the emitted alias as the column key and the axis value as the
  header; an empty axis emits no measure columns. A malformed axis, or one
  that is also a row key, drops the whole grouping payload.

### Patch Changes

- 01100d3: `@lcabrera/server` now declares `zod` at `^4.6.1`; a consumer installing it
  resolves that release or later. `@lcabrera/devkit` pins Node 26.8.2 in the
  `.node-version` it writes into a new repository, and derives the install band
  from that pin.

## 0.6.0

### Minor Changes

- 38dd86c: A table can state a restriction it cannot change, and a view arrived at can open
  at its declared columns every time (ADR-094).

  **`@lcabrera/ui` gains `lockedFilters` on the loader `meta`.** Entries of
  `{ columnKey, label, value }` plus an optional `refusal`, rendered by the filters
  panel as its own section above the reader's own filters, with its own heading and
  count. It offers no control, so `Clear Filters` and `Reset Filters` cannot reach
  it and `Active Filters (n)` still counts only what a reader can take off. A
  restriction that could not be read renders its `refusal` rather than an empty
  list. `toLockedFiltersHeading` renders the same entries as one line for a surface
  with a title rather than a panel. Nothing here is a `ColumnFilter` and nothing
  derived from it narrows a read.

  **`@lcabrera/ui` gains `isColumnLayoutTransient` on the loader `meta`.** With it,
  `columnOrder`, `columnPinning`, `columnSizing` and `columnVisibility` are neither
  restored from the persistence cookie nor written to it, so the grid paints its
  declared columns in declared order on every request. The write half is part of the
  feature: without it a layout change costs a `Set-Cookie` and a header carried on
  every later request for state nothing reads, and the persistence action reports
  success for a write it did not make. Filters and sorting are untouched — they
  travel in the URL.

  Both are route-declared and re-asserted unconditionally by
  `createTableRouteLoader`, so the client-controlled UI-flags cookie can neither
  claim nor deny either one.

  `resolveLockedFilters` may answer synchronously or with a promise, and it is
  started alongside the grouping-capability resolver rather than after it. Whichever
  way either one fails — a throw where it stands, or a rejected promise — the loader
  rejects with the first failure while the other's promise stays attended, so a
  failing pair leaves no unhandled rejection behind.

  **Breaking, `@lcabrera/server`: `toGroupHeading` is replaced by
  `resolveGroupRestriction`,** at
  `@lcabrera/server/db/olap/resolve-group-restriction.util`. It answers the same
  request as a list — one `{ columnKey, label, value }` per group key, outermost
  first — instead of a joined string, and it refuses rather than returning nothing.
  It refuses on the same conditions as `resolveGroupRead`, in the same order and
  out of the same message map, so a surface stating the restriction and a surface
  rendering the refused page cannot say different things about one request. A
  caller that wants the old string joins the entries, or uses `@lcabrera/ui`'s
  `toLockedFiltersHeading`.

  Migration: replace

  ```ts
  toGroupHeading({ columns, params, truncations });
  ```

  with

  ```ts
  const restriction = await resolveGroupRestriction({
    columns,
    isGroupRequired: true,
    params,
    selectTruncations,
  });
  ```

  `truncations` is no longer passed in; `selectTruncations` is the same catalogue
  lookup `resolveGroupRead` already takes, and it is called only when the token
  carries granularities.

### Patch Changes

- 62bb601: Stop shipping documents a consumer cannot read, and gate the recurrence.

  `@lcabrera/ui`, `@lcabrera/server` and `@lcabrera/utils` shipped the whole
  markdown set beside their source — every `ARCHITECTURE.md`, the artifact
  inventory, the pattern guide. Those are written for a reader who has the
  repository cloned: in an install they are pages of relative links to a decisions
  directory that is not in the tarball, plus decision citations by bare number.
  `files` now carries `"!src/**/*.md"`, so the source arrives without them and the
  README states what a consumer needs, linking the rest by absolute URL.

  Every other published package carries the same negation for whichever directory
  it publishes its source from — `src`, or `scripts` for the two `.mjs` packages.
  It is inert in each of them today and changes nothing that ships, which a
  before/after comparison of every packed file list confirms. It is there
  because it is the only guard that makes a newly added `src/ARCHITECTURE.md`
  fail to ship outright, rather than merely be likely to trip the content gate on
  its way out. `@lcabrera/devkit`'s `assets` are the deliberate exception: that
  markdown is what the package exists to copy.

  `@lcabrera/repo-standards` adds `repo-verify-shipped-docs`, which packs each
  package named in `publishing.publicPackageDirs` and reads the markdown back out
  of the tarball — `files` decides its corpus, not the working tree, which is the
  only way to see a negated pattern at all. It reports a relative link that leaves
  the package, a link to a file the package does not ship, a path anchored at one
  of the author repository's own directories (`gates.shippedDocs.repoOnlyDirs`,
  defaulting to the conventional monorepo layout), and a decision cited with no
  absolute URL on the line. An empty package roster, and any package that ships no
  readable document, are refused rather than passed.

  The remaining published READMEs stop naming the repository's own tree in
  passing: the source directory each package lives in is now a link a reader can
  open.

- a26ff71: Remove the comments a declaration's name, signature and types already state,
  from every package source.

  Nothing about behaviour changes, but the removal is visible in an editor: a
  declaration's JSDoc is carried into the published `.d.mts`, so a tooltip that
  used to show a paragraph now shows the signature. What the paragraph said lives
  where it is dated — the ADR that owns the decision, or the pull request that
  made it — and the annotations a build reads (`@param`, `@returns` and the rest,
  in the JavaScript sources that ship them) are untouched, as are the one-line
  notes on a member of an exported type, which reach an installer and state what
  the member's own type cannot.

  Four declarations changed shape rather than only losing prose, because their
  only body was a comment and removing it left an empty block: `getApiBaseUrl`
  resolves a request URL through a helper instead of swallowing the parse in an
  empty `catch`, `parseVersionedPayload` and `collectPersistedStateSlices` return
  and `continue` explicitly, and the logger's no-op is an expression. Each behaves
  as it did. `collectPersistedStateSlices` also drops its `transformRaw`
  parameter, which every caller filled with the percent-decode
  `parseVersionedPayload` already performs.

  Two union member orders moved with them — `TableResponseError`'s arms and
  `AggregateItem`'s intersection — because the sort those rules apply reads the
  member's source text, and the text no longer carries a comment. A union is
  unordered to a consumer.

- Updated dependencies [62bb601]
- Updated dependencies [a26ff71]
  - @lcabrera/api@0.4.2

## 0.5.0

### Minor Changes

- f8edbbc: **Breaking**, landing as a `minor` because `@lcabrera/ui` is pre-1.0 — while a
  package is `0.x` a break is a `minor`, never a `major` (see `packages/CLAUDE.md`).

  A group's rows now open in a **route** rather than being spliced underneath the
  group row. The inline drill is gone, and with it three props.

  **Removed from the public surface:**

  - `onDrillGroup` (`TableLayout`) and `fetchDrill` (`TableRouteView`,
    `useTableRoutePage`)
  - `isGroupDrillEnabled` (loader `meta`)
  - `TableGroupDrillFetcher`, `TableGroupDrillRequest`, and the drill row types
  - `toGroupKeyColumnFilter`, whose only consumer was the hand-off row

  **`@lcabrera/server` gains `resolveGroupRead`** — the whole decision of what a
  request that may name a group should read: token present or not, an unreadable
  one refused, the translation applied, the page positioned. A route supplies only
  its page ceiling, its tiebreaker column, and the catalogue lookup for a truncated
  key. It returns a read or a refusal carrying the sentence to render.

  `resolveGroupRead` takes `isGroupRequired` for a route that serves nothing but
  one group: there, an absent token is refused rather than read as the whole set.

  **`@lcabrera/server` also gains `toGroupHeading`** — the heading that route
  shows, read back out of the token. A truncated key is formatted as its period, so
  the heading reads `2021-06` like the group row that was clicked rather than the
  instant underneath it.

  **Added in their place:** `groupDetailsPath` on the loader `meta` — where the
  route serves one group's rows. A path rather than a callback, because a function
  does not survive the loader boundary and a path does, so the whole pair collapses
  into one declaration alongside every other capability. Absent means the
  affordance is not offered, so a route that declared neither is unaffected.

  The innermost key of a complete group row becomes a link carrying the group as a
  token plus every other search param; the route it opens reads them as its floor.
  The link is not a tab stop — `tabIndex={-1}` with `Enter` handled on the focused
  cell, the same rule the chevron follows, because the grid has exactly one tab
  stop addressed by row key plus column key.

  **Also added: `isUrlStateNested`.** A table rendering inside another table's
  route shares its URL, and the table's own sort and filters travel through that
  URL — it is the only channel its loader reads. Declared, every search param the
  table writes and reads carries a `nested.` prefix, so both tables own their state
  on one URL and neither re-filters the other. The group link seeds the nested
  params from the list's, which is the floor the group was computed under, so the
  route opens on exactly the set the count beside it described and a reader can
  narrow from there.

  Suppressing the write instead was tried and is wrong: the drawer would show the
  new filter and the grid would keep the old rows.

  **Why the shape changed rather than the drill being fixed.** The bounded page
  never paged again, so "show me this group's orders" was permanently truncated.
  The cost was not the fetch but the state around it: a four-member status per
  group, chrome rows that are neither summary nor data occupying real height in
  the virtualized row array, a marker field parallel to the group marker, and a
  splice inside the loop that builds the row/meta pair the focus model indexes by.
  A render-path `TypeError` that emptied the whole table took three composing
  defects to produce, none of them in the drill's own logic and all three in
  machinery that existed only to splice rows into a grid not built to have rows
  spliced into it.

  `TableGroupTreeRowMeta` loses `isDrillable`; `hasChildren` alone decides
  `aria-expanded`, and a leaf group is simply not a tree node to open.

  Migrating: replace `isGroupDrillEnabled: true` plus a `fetchDrill` prop with
  `groupDetailsPath: '<your route>'` on the loader `meta`, and serve that route.
  Removing them is a compile error rather than a silently inert affordance.

  See ADR-087, which supersedes ADR-079.

### Patch Changes

- 55211d7: Point `homepage`, `bugs` and `repository.url` at the repository's new name.

  The old URLs still resolve — GitHub redirects them — but only while the old name
  stays unregistered, and a published version's metadata can never be corrected in
  place. Every already-published version keeps the old URL permanently, so this is
  the first release whose links are right on their own.

  `@lcabrera/eslint-plugin` also changes what it prints into a consumer's lint
  output. ESLint shows `meta.docs.url` beside every finding, and none of the ten
  rules had a URL that resolved: eight emitted `https://example.com/rule/<name>`,
  the placeholder the first rule was scaffolded from, and two pointed at a
  `/rules/<name>` path this repository has never had. All ten now link to the
  rule's own section in the package README, which does exist, and they build that
  link from one shared factory instead of ten copies — the copies are what let
  eight of them drift.

- 9f1cc03: JSDoc on exported types is shorter. Signatures are unchanged. Comments that only
  restated a name are gone; traps and invariants stay on the line they govern
  (ADR-088).
- Updated dependencies [55211d7]
- Updated dependencies [9f1cc03]
  - @lcabrera/api@0.4.1

## 0.4.0

### Minor Changes

- 4911e39: Each aggregate selected on a grouped Table now renders as **its own column**,
  under a two-level header naming the source column above the function.

  Previously every aggregate applied to a column landed in that column's single
  cell, so two measures on `Total Amount` rendered as one cell reading
  `Average … Minimum …` — truncated together, under a header that named neither,
  and sortable, resizable and pinnable neither separately nor at all. A measure is
  a column's worth of data; giving it a column puts it inside the machinery every
  other column already has.

  The columns are **derived, not declared**: they appear when a grouping is
  applied and vanish when it clears, and nothing about them reaches the persisted
  column layout — so a deselected aggregate needs no cleanup, and ungrouping
  restores your own columns exactly. A **primary-key** column is measured beside
  itself rather than replaced, because a table with no column carrying
  `isPrimaryKey` cannot resolve a row id for its CRUD links.

  Sorting a measure column now reaches the query. `toGroupSort` turns a sort
  naming a measure into an aggregate `ORDER BY` term and places it after the key
  terms, which is the one position that both orders something and is accepted —
  an aggregate ahead of a key is refused rather than quietly demoted.

  **Breaking, for a consumer calling the column derivations directly.**
  `deriveColumnViewState` and `getPinnedDerivedColumnsState` now require an
  `aggregates` argument. It is required rather than defaulted on purpose: these
  functions are re-run on every column change, and a caller free to omit it would
  silently paint the source column instead of its measures on the next pin, hide
  or resize. Pass the applied `aggregates` from the grouping state — `[]` where
  nothing is grouped.

  Two additive changes to the published type surface:

  - `DataKey` admits `AggregateColumnKey` (`` `${string}:${TableAggregateFn}` ``),
    by the same precedent that admits `'actions'` — a column identity that names
    no field of the row.
  - `TableColumn` gains an optional `headerGroupLabel`, the name stated above a
    derived column in the header band.
  - `pruneSortingToColumns` is exported: it drops a sort naming a column
    **nothing can order by**, which is what stops a measure sort outliving its
    column. It takes the declared column keys and the painted ones as two
    separate arguments, because a measured column is replaced while grouped —
    pruning against the painted list alone would discard a sort on a column that
    is merely not on screen.

  A measure **inherits its source column's layout locks**. `isStatic` and
  `isResizable` carry onto the derived columns, so a column you froze cannot be
  pinned, hidden or resized through the measures that replace it — every layout
  action on a measure acts on the column it measures, which would otherwise have
  made a measure a way around the lock. The flags describing the _data_ do not
  carry: a measure is never filterable or groupable and always sortable,
  whatever its source allows.

  **One known limitation.** A measured column is replaced, and every row renders
  over the same columns — so a **drilled detail row** has no cell for its own raw
  value while an aggregate is applied to that column. Keeping the source column
  alongside its measures would fix it at the cost of an empty column on every
  group row of every grouped view, to serve rows only a drill produces. The
  inline drill is being replaced by a modal route that applies no grouping, where
  every declared column is present and the question does not arise.

- e8a19de: Grouped reads can now be a **cube**, alongside `flat` and `rollup`.

  `GroupingMode` gains `'cube'`, which emits every subset of the group keys as an
  explicit grouping set — the same construct the other two modes already compile
  to (ADR-059), so nothing about decoding a grouped row changes. The mask still
  tells a structural NULL from a real one, and `groupingSetMasks` still ships in
  emission order.

  ```ts
  await selectGroupedRows({
    aggregates: [{ fn: 'count' }, { column: 'amount', fn: 'sum' }],
    allowedColumns: ['region', 'channel', 'amount'],
    grouping: 'cube',
    keys: ['region', 'channel'],
    maxRows: 5000,
    schema: 'public',
    table: 'orders',
  });
  // grouping sets: (region, channel), (region), (channel), ()
  ```

  **A cube result is a lattice, not a tree.** `(channel)` with no region is a
  child of no region row and has no depth, so a consumer that indents grouped rows
  by path length is correct for `flat` and `rollup` and wrong here — render a cube
  flat, with each row carrying its own coordinates. The rows stay long, one per
  grouping-set combination, so a pivot projection remains possible later.

  **A cube is capped at three group keys**, one below the four the other modes
  allow, and is refused at construction with the existing `'too-many-keys'`
  reason. Its set count is `2ⁿ` rather than `n+1`, and the cardinality estimate
  cannot be relied on to catch that: the estimate is `unknown` whenever a key has
  no statistics, and unknown warns rather than refuses, so on an unanalysed table
  there would be no bound at all.

  **The depth-refusal message now names the mode**, for every mode rather than
  only for cube. For the same over-deep `flat` request that previously read:

  > A grouped query takes at most 4 group keys; got 5.

  it now reads:

  > A flat grouping takes at most 4 group keys; got 5.

  The cap for `flat` and `rollup` is unchanged at four — only the wording moved.
  Cube then states its own lower cap in the same shape: `A cube grouping takes at
  most 3 group keys; got 4.`

  Anything matching on that message text needs updating. The `reason`
  discriminant is unchanged and is what callers should branch on.

- ae3022a: A date or timestamp column can now be a group key at a chosen granularity —
  year, quarter, month or day — instead of being refused for holding one value per
  calendar day.

  ```ts
  await selectGroupedRows({
    aggregates: [{ fn: 'count' }, { column: 'total_amount', fn: 'sum' }],
    allowedColumns: ['order_date', 'total_amount'],
    grouping: 'rollup',
    keys: ['order_date'],
    maxRows: 5000,
    periods: { order_date: 'month' }, // ← new
    schema: 'public',
    table: 'orders',
  });
  ```

  The granularity is a **column-keyed map beside** the key list, not a member of
  it: a column can be a group key at most once, so a map is per-key by
  construction and `keys` stays `readonly string[]` in both packages, in the URL
  and in every group path. `OlapGroupPeriod` lives in `@lcabrera/api` and both
  other packages alias it — it travels in two params, so it is wire vocabulary.

  **`ColumnGroupingCapability` gains `periods`, and it is independent of
  `canGroup`.** A date column is routinely refused as a raw key and legal at a
  month, so read `periods` _instead of_ `canGroup` for a temporal column rather
  than after it:

  ```ts
  { column: 'order_date', typeName: 'date', role: 'dimension',
    canGroup: false, refusal: 'too-many-distinct', distinctEstimate: 1800,
    periods: ['month', 'quarter', 'year'] }
  ```

  The cardinality guard measures the **truncated** expression. `pg_stats` has no
  distinct count for `date_trunc('month', c)`, so the capabilities query now reads
  the column's histogram range and the estimate is bounded by both that range and
  the raw distinct count.

  **Truncation is performed in a stated time zone.** `date_trunc(field,
  timestamptz)` resolves against the session `TimeZone`, so the same order falls in
  December for one caller and January for another. `timestamptz` keys are pinned to
  UTC; `date` and `timestamp` are cast so the call cannot promote them through the
  session zone.

  **Drilling a truncated group is a half-open range**, `gte` the period start and
  `lt` the next — the group's value is a period start no row holds, so an equality
  returns the boundary row alone. `toDrillRead` takes a new `truncations` argument
  for this; `toGroupKeyTruncations` builds it from the capabilities. `toGroupRow`
  and `decodeGroupedRows` take the same argument, and use it to head a period group
  `2021-06` rather than with an ISO instant.

  In `@lcabrera/ui`, an applied temporal key in the settings drawer carries a
  granularity control offering exactly the periods the route reports. The
  `grouping` URL param gains a `gran` member beside `agg`; it is dropped when
  empty, so an untruncated grouping produces the link it always did.

  **Breaking for anyone constructing these types by hand.**
  `ColumnGroupingCapability.periods` and `TableGroupingState.periods` are required
  rather than optional — a surface that omitted one would silently offer nothing.
  Values produced by `getColumnGroupingCapabilities` and the loader are unaffected.

- 7addbad: A grouped read can be issued and decoded without the caller re-deriving how.

  `@lcabrera/server/db/olap` shipped `toGroupRow`, which decodes one row. What it
  did not ship was the step either side of it: building the aggregate list a
  grouped read is issued with, pairing each requested aggregate with the alias the
  builder projected it under, and deriving the grouped `ORDER BY`. Every consumer
  had to write those again, against a result that already carries everything they
  need.

  **`toGroupAggregates` and `decodeGroupedRows` are two halves of one convention.**
  A grouped read always asks for `count(*)`, because a group row states how many
  rows it covers whether or not the route selected an aggregate — and the position
  `count` occupies is the position the decode skips. Nothing in the type system
  relates the two, so they ship in one module for the reason ADR-082 keeps an
  encoder beside its parser: split apart they can disagree in any way at all and
  still compile, and the symptom is every aggregate rendering against its
  neighbour's column, with no error anywhere.

  **`toGroupSort`** derives the grouped `ORDER BY` from the table's own sort — one
  term per key in nesting order, carrying the user's direction where they sorted
  that key and ascending where they did not. The nesting order is the tree, so a
  sort sets a level's direction rather than reordering the levels. A sort on any
  other column is dropped, because a grouped result has one row per group and no
  row of that column's values.

  A route now supplies its table, the aggregates its UI offered, and its row
  ceiling. Nothing else.

- f85324d: Adds a column filter that selects the rows where a column **holds no value**.

  Until now every member of `ColumnFilter` carried a value and mapped to a
  comparison, and SQL equality against NULL is never true — so there was no
  filter a user could build, or a URL could carry, that selected null rows. The
  gap was load-bearing: `resolveDrillHandoffSearch` refuses to offer its link at
  all when a group's key is NULL, because "the filter vocabulary has no 'is null'
  member", and the NULL group is the one a reader is most likely to click into.

  **The query layer already emitted `IS NULL`.** `QueryFilter` has a unary arm and
  `appendFilterClause` gives it a branch that binds no parameter. What was missing
  was a vocabulary that could reach it, so this adds the span between: an
  `EmptyFilter` in both packages' `ColumnFilter` unions, a `toQueryFilters` arm
  producing the unary filter, a URL codec, and the operators in the filter editor.

  **It is its own `type`, not an operator on the value-carrying filters.**
  Emptiness is not a comparison: adding `isEmpty` to `TextFilter` and its siblings
  would put a `value` on every one of them that must then be ignored, and force
  each editor to hide its own input. One value-less member keeps "carries a value"
  true of every other member of the union.

  **Empty means SQL NULL and deliberately not the empty string.** A text column
  can hold both and they are different facts — `''` is a value someone stored.
  A column where `''` is meaningful wants a text `equals ''`.

  The operators are offered for **every** column type, because any column can hold
  nothing; the data type decides which comparisons make sense, not whether
  emptiness does.

  **In the URL it is an object, `{"op":"ie"}`, not an array.** Every other
  compact filter is an array, and a select filter is written as its bare values —
  so `["ie"]` already means "this column equals the value `ie`". Claiming that
  form would have made `ie` and `nie` reserved words in a position holding
  arbitrary user data, turning a consumer's "country is ie" link into "country is
  empty" with nothing to say so.

  A boolean column gets these operators from `BooleanFilterInput` rather than the
  operator dropdown, which `FilterInputs` does not render for one.

  For consumers: `ColumnFilter` gains a variant, so an exhaustive `switch` over
  `filter.type` that previously compiled may now need an arm. Three such
  dispatches inside these packages did — the URL serializer, the drawer's
  validity check, and the URL-restore compatibility check — and each would have
  dropped the filter silently rather than failing.

- dd82183: The OLAP seam is now part of the packages, so a consumer no longer has to write
  it.

  Grouping, rollup, cube and drill are features of a table in the same sense that
  sorting and filtering are, but the code joining the query engine to the grid had
  to be written by the consuming app: how to decode a grouped read, and how to turn
  a group row back into a query for the rows underneath it. Both are now shipped
  (ADR-082).

  **`@lcabrera/server` gains `db/olap/`.**

  - `toGroupRow` turns one row of a grouped read into the group summary a grid
    renders, decoding the `GROUPING()` mask — the only thing that separates a
    subtotal from a genuine NULL, since the two are textually identical. It sits
    beside `build-group-query`, which is what writes that mask.
  - `toDrillRead` turns a group row into the paginated read of the rows underneath
    it, carrying four rules that are easy to get wrong and quiet when they are: the
    grouped view's filters are inherited unchanged, a NULL key becomes `IS NULL`
    rather than an equality that is never true, group-key terms come out of the
    sort while the primary key goes in as a tiebreaker, and the read carries no
    grouping — which would otherwise return group rows again. It answers a typed
    refusal for a grand total, a subtotal or an incomplete path rather than an
    empty page.
  - `toGroupLabel` formats a group key against the closed dimension vocabulary.

  Your route supplies its own primary key and page ceiling, and nothing else.

  **`@lcabrera/api` gains `olap/`** — the wire codec for a drill request.
  `encodeDrillGroup` and `parseDrillGroup` are two halves of one thing and now live
  together, so a browser encoder and a server parser cannot drift apart. It also
  carries `OLAP_GROUP_ROW_FIELD`, the row field a grouped read attaches its summary
  to, which `@lcabrera/ui` re-declares as `TABLE_GROUP_ROW_FIELD`.

  **`@lcabrera/server` now depends on `@lcabrera/api`.** The dependency runs
  Node → browser-safe, which is the harmless direction: `@lcabrera/api` declares no
  dependencies of its own, so nothing new enters your graph.

  No existing API changed.

- d8113ad: `QueryFilter` gains an `isNull` operator.

  `UnaryOperator` was `'isNotNull'` alone, which left "this column is null"
  inexpressible — and it cannot be spelled as an equality, because SQL's
  three-valued logic makes `col = NULL` never match, not even a null row. The
  vocabulary is now closed under negation:

  ```ts
  filters: [{ column: 'shipping_country', operator: 'isNull' }];
  // → WHERE "shipping_country" IS NULL
  ```

  Like `isNotNull` it carries no value and consumes no parameter slot, so filters
  after it keep their placeholders.

  **Widening the union is breaking for a consumer that exhaustively switches on
  `UnaryOperator`** with no default arm. That is the intended shape: the operator
  maps in this package are closed records, which is what makes a new operator a
  type error rather than a silent gap.

### Patch Changes

- Updated dependencies [ae3022a]
- Updated dependencies [dd82183]
  - @lcabrera/api@0.4.0

## 0.3.0

### Minor Changes

- 8787dcd: `@lcabrera/server` gains `getColumnGroupingCapabilities`
  (`@lcabrera/server/db/get-column-grouping-capabilities.util`) — the answer to
  "may this column be grouped, and what may it be aggregated with?", resolved from
  the Postgres catalogue in one round trip rather than from a hand-maintained type
  map.

  It applies two gates, and a column must clear both. The **analytical role**,
  derived from `pg_type.typcategory`, decides what is worth offering: dimensions
  (string, boolean, date, enum) are group keys, facts (the numeric family) are
  aggregated and may be keys when their statistics show low cardinality, and
  everything else — `jsonb`, geometric types, arrays, `bytea` — is out of both. The
  **catalogue** then decides what Postgres can actually do, so an extension or
  domain type the role table has no opinion about still cannot reach an operator it
  lacks, and a `boolean` column is not offered the `min`/`max` Postgres does not
  define for it.

  The role gate exists because the catalogue alone gets `jsonb` wrong: it has an
  equality operator, so `GROUP BY` on it parses and runs, and a catalogue-only rule
  would offer a column whose grouping is analytically meaningless.

  A refused column carries one of five distinguishable reasons rather than a bare
  `false`, so a UI can say why — `not-a-dimension`, `no-equality-operator`,
  `unique-ish`, `stats-unavailable`, `too-many-distinct`. Grouping by a primary key
  is the likeliest mistake, and it reports as `unique-ish`.

  Schema, table and the column list are all bound parameters, so the query has no
  identifier-interpolation surface. `@lcabrera/server/db/group-query-builder/group-query-builder.types`
  is exported alongside it for `ColumnGroupingCapability`, `AggregateFn` and the
  refusal-reason union.

  Additive only — no existing export changes.

- d33b98d: `@lcabrera/server` gains `resolveFilterOptionsSource`
  (`@lcabrera/server/filters/resolve-filter-options-source.util`) — the
  authorization step in front of `selectFilterOptions`, plus the
  `FilterOptionsSources` registry shape it reads.

  `selectFilterOptions` allow-lists the column it is handed, but `schema` and
  `table` reach it as data and it has no basis to judge either. A consumer serving
  a generic distinct-values endpoint receives all three identifiers on a request,
  so it must decide **which sources may be asked at all** before any SQL is
  composed — and that question has had no package-side answer, which is why two
  consumers in this repository had each hand-rolled the same lookup.

  The registry stays the caller's: `schema.table` → the columns that source
  exposes → each column's `ColumnType`. What the package now owns is the rule.
  Given a request it returns the source's `allowedColumns` and the column's type,
  ready to hand to `selectFilterOptions`, or a refusal that separates an unknown
  source from an unknown column — a value rather than a throw, because the edges
  consuming it answer differently and neither wants to catch. Keep the refusal out
  of the response body: naming which half failed tells a caller which tables
  exist.

  Both lookups read own properties only, so a request for the column
  `constructor` is refused rather than resolving to `Object`'s and producing a
  `columnType` that is a function.

  Additive only — no existing export changes.

- f6607ec: Add `buildGroupQuery` — grouped reads over `GROUP BY GROUPING SETS`.

  New subpath `./db/group-query-builder/build-group-query.util`. It turns a
  `GroupQueryDescriptor` into a parameterized grouped query: the group keys, one
  variadic `GROUPING(k₁, …, kₙ)` mask, the requested aggregates (with optional
  `FILTER (WHERE …)`), `GROUP BY GROUPING SETS`, a subtotal-aware `ORDER BY` and a
  `LIMIT` backstop. `flat` and `rollup` are supported; rollup is expanded into
  explicit sets in TypeScript rather than emitted as `ROLLUP(…)` sugar (ADR-059).

  The result carries `keys`, `maskAlias` and `groupingSetMasks` beside the SQL,
  because a grouped row cannot be read without them: under a rollup, a NULL
  `shipping_country` is either a real NULL or the subtotal across every country,
  and only `GROUPING()` tells them apart.

  Legality is passed in, not re-derived. The descriptor takes the
  `ColumnGroupingCapability` map that `getColumnGroupingCapabilities` resolves
  from the catalogue, and the builder refuses a group key the catalogue turned
  down or an aggregate it does not offer — so `min(jsonb)` is a message naming the
  column and its type rather than a driver error at execution. `allowedColumns` is
  **required** here, unlike `SelectQueryDescriptor` where it is opt-in: every group
  key is request-derived by construction.

  Two construction-time refusals worth knowing about, both for failures Postgres
  reports quietly. An alias longer than 63 characters is refused rather than
  truncated, because Postgres truncates with only a `NOTICE` and `pg` then folds
  two truncation-equal aliases into one row key holding the second value — losing
  the first column with no error anywhere; pass a shorter explicit `alias`. And a
  projected alias may not collide with a real column of the table, which is what
  would otherwise happen to `group_mask` or `count_rows`.

  `GroupingMode` is `'flat' | 'rollup'` today. Grouping guard rails, the per-query
  timeout and cube expansion are not part of this.

  **Breaking for one published type.** `ColumnGroupingCapability` (from the
  `./db/group-query-builder/group-query-builder.types` subpath) is now
  discriminated on `canGroup`, so a refusal must carry its reason:

  ```ts
  | { canGroup: false; refusal: GroupKeyRefusalReason; … }
  | { canGroup: true;  refusal?: never; … }
  ```

  Reading is unaffected — `capability.refusal` still resolves without narrowing
  first, and `getColumnGroupingCapabilities` returns the same values it always
  did. What no longer compiles is _constructing_ one — a test double, or a
  hand-built capability map — with `canGroup: false` and no `refusal`, or with a
  `canGroup` computed as a `boolean` expression rather than a literal.

  That pairing was already the documented contract; it just was not enforced, and
  the gap was reachable: a capability map built by hand could make the builder
  report `not a legal group key: undefined`. Widening the type back would restore
  a state that has no meaning — a column refused for no reason — so the flag and
  its reason move together instead.

- f16ffa7: `selectGroupedRows` now bounds the read it runs, and a grouped read that is
  refused or cut short has a type.

  **Guard rails.** Before the query runs, the group keys' distinct estimates are
  combined over the grouping sets that will actually be emitted. Above 50 000
  estimated rows the read is refused — naming the widest group key, which is the
  one whose removal helps most; above 5 000 it runs and reports a warning beside
  the rows. When the table has never been analysed there is no estimate to work
  from, and the read **proceeds** rather than being refused: statistics are absent
  on every freshly restored database, and refusing there would make grouping look
  broken exactly where it is most needed. It runs under a row limit instead, and
  reaching that limit is itself a refusal — a grouped result missing its tail is
  missing the subtotals that belong to it, so it reads exactly like a correct one.

  **A per-query statement timeout.** A grouped read now runs in a transaction
  carrying its own `statement_timeout`, from a new optional
  `DB_GROUP_STATEMENT_TIMEOUT_MS` (10 s, deliberately well below the pool-wide
  `DB_STATEMENT_TIMEOUT_MS`). It is set transaction-locally through `set_config`,
  so it is gone at `COMMIT` and cannot re-tune later queries that borrow the same
  pooled connection.

  **New exports.**

  - `@lcabrera/server/errors/query-canceled.error` — `QueryCanceledError`, SQLSTATE
    `57014`, extending `PersistenceError`. Named for the code rather than for the
    timeout, since `pg_cancel_backend` raises it too.
  - `@lcabrera/server/errors/grouping-refused.error` — `GroupingRefusedError`,
    carrying `reason`, the offending `column` and the estimated rows.
  - `@lcabrera/server/errors/to-serializable-db-error.util` —
    `toSerializableDbError`, which maps either into `SerializableDbError`, a plain
    discriminated union with no prototype. Use it at any loader or action edge:
    React Router single fetch drops functions, so an error class arrives at the
    client unrecognisable and, `Error.message` being non-enumerable, without its
    message.
  - `SerializableDbError` and `GroupingRefusalReason` on
    `@lcabrera/server/errors/errors.types`; `GroupCardinalityEstimate`,
    `GroupCardinalityWarning`, `GroupGuardRails` and `GroupRowLimit` on
    `@lcabrera/server/db/group-query-builder/group-query-builder.types`;
    `MAX_GROUP_ROWS_WARN`/`MAX_GROUP_ROWS_REFUSE` on the grouping constants.

  **Behavioural changes to know about.**

  - `selectGroupedRows` returns `estimate` and, when there is one, `warning`
    alongside the existing decode metadata.
  - `buildGroupQuery` returns `guardRails`, and the `LIMIT` it emits is the rails'
    answer rather than the requested `maxRows`. Read
    `guardRails.rowLimit.limit` if you need the number that ran.
  - The grouped-read assertions now throw `GroupingRefusedError` instead of a bare
    `Error` — including an allow-list or malformed-identifier refusal, which used
    to escape as a plain `Error`. Messages are unchanged, and it still extends
    `Error` — but it is **not** a `PersistenceError`, because nothing in it came
    from the driver. A consumer using `instanceof PersistenceError` as "everything
    this package throws" needs the second arm, or `toSerializableDbError`, which
    covers both.
  - `runInTransaction` translates its own `BEGIN` and `COMMIT` failures through
    `mapDbError`; they were the last statements in the package reaching the driver
    untranslated. A caller that was matching on pg's text for those two will stop
    matching — the original stays on `Error.cause`. What the callback throws is
    rethrown untouched, as before.
  - Passing your own `tx` to `selectGroupedRows` applies the grouped-read ceiling
    to the rest of **that** transaction, not only to this call — a consequence of
    the timeout being transaction-local. Call it without `tx` to get a transaction
    scoped to the read alone.

- b03eb65: Admit `inet`/`cidr` and `interval` columns to the grouping role table.

  `getColumnGroupingCapabilities` previously refused all three with
  `not-a-dimension`, because their Postgres type categories were not in the
  analytical-role mapping. An `inet` or `cidr` column now resolves as a dimension
  and may be a group key; an `interval` resolves as a fact and is offered `sum` and
  `avg`, which Postgres defines for it and for no other non-numeric type.

  `uuid` is unchanged and still refused — it shares its type category with `jsonb`
  and is indistinguishable from one in the catalogue, so admitting it is a separate
  decision rather than an extension of this one.

- fa5a878: Admit `uuid` columns as grouping dimensions.

  `getColumnGroupingCapabilities` previously refused every `uuid` column with
  `not-a-dimension`, because Postgres files `uuid` under the same type category as
  `jsonb` and the analytical-role gate resolves from that category. A foreign-key
  `uuid` — `tenant_id`, `region_id` — is now a legal group key, offered `count`
  and `countDistinct`.

  `uuid` is admitted by name rather than by category, so `jsonb`, `xml` and
  `bytea` remain refused. It also has to demonstrate low cardinality: unlike an
  ordinary dimension, a `uuid` column with no statistics is refused
  `stats-unavailable` rather than grouped optimistically, and a primary-key `uuid`
  is still refused `unique-ish`.

  **Breaking for one published type.** `ColumnCapabilityRow` (from the
  `./db/group-query-builder/group-query-builder.types` subpath) gains a required
  `typeNamespace` field, so code that _constructs_ one — a test double, or a
  hand-written query typed to that shape — no longer compiles until it supplies
  the field. Reading a row is unaffected, and no exported function takes one as a
  parameter.

  The field is required rather than optional on purpose: the name alone does not
  identify a type. Type names are per-schema, so a `CREATE TYPE app.uuid AS (…)`
  composite reports `typname = 'uuid'` exactly like the built-in, and matching
  without the namespace would admit an unrenderable type as a group key. An
  optional field would let a caller silently skip the only value that tells the
  two apart.

- acea1bd: Row grouping supports several keys at once, and which aggregates a column may
  take is now decided by that column's real Postgres type rather than by its
  declared `dataType`.

  **What is new**

  - **Multi-key grouping** up to `MAX_TABLE_GROUP_KEYS`, refused beyond it. The
    key order is the grouped query's nesting order, so it is preserved
    end to end and a reorder is a real edit.
  - **Aggregate selection**, one aggregate per column, offered from the
    catalogue's per-column answer. A menu shaped from `TableColumn.dataType`
    offers `sum` on a `numeric` it reports as `string` and hides it on the one
    column that can take it; this reads the real type instead (ADR-058).
  - **A Grouping tab** in the table settings drawer, present only where the route
    declared `isGroupingEnabled`.
  - `createTableRouteLoader` takes an optional `resolveGroupingCapabilities`, and
    ships its answer on `metaState.groupingCapabilities` — spread last and
    unconditionally, so a client-controlled cookie cannot seed it (ADR-063).
  - `@lcabrera/server` exports `db/group-query-builder/group-query-builder.constants`.

  **What this deliberately does not do**

  - **Filtered aggregates are deferred.** The compact `grouping` search param
    carries a column-to-function map with no slot for a per-aggregate filter or
    alias, so a filtered aggregate cannot round-trip through the transport the
    whole grouping configuration travels in. Every path `@lcabrera/ui` owns is
    closed to one — no menu entry, no command, and no state the grouping store can
    hold describes it. `GroupAggregate.filters` still exists on
    `@lcabrera/server`, so a consumer calling `selectGroupedRows` directly can
    still build a filtered aggregate: what is closed is reaching one through the
    table, not the capability itself. Lifting the deferral means extending the
    param first.
  - **A group key or aggregate the database catalogue refuses still raises.** Both
    menus are built from the resolved capabilities, so the table cannot offer one;
    a request assembled by hand reaches `assertGroupKeys` /
    `assertGroupAggregates` and throws. Rendering that refusal instead is tracked
    separately, and `groupingCapabilities` carries `canGroup` and the refusal
    reason for it.

  **Breaking, for a consumer of `@lcabrera/ui`**

  - `TableGroupRowSummary` replaces `columnKey`/`label` with `path`, an ordered
    list of `{ columnKey, label }`, and adds `aggregates`. A single-key grouping
    is the one-element case. A route that builds group rows itself has to build
    the new shape; `getTableGroupRowSummary` refuses the old one rather than
    rendering half a group heading.
  - `TableGroupingState` gains a required `aggregates` map.
  - `createTableRouteLoader`'s loader is now `async`, and the `grouping` it hands
    `fetchPage` is a `TableGroupingState` rather than a `readonly string[]`.
    `TableRouteLoaderData` is unchanged for consumers — it awaits the return — but
    a route that called the loader directly must await it.

- b882b3a: **Breaking:** a grouped grid renders a hierarchy column instead of a spanning
  banner, rollup emits subtotals and a grand total, and an aggregate sort that
  would rank an ancestor is refused rather than silently demoted (ADR-065).

  ## What a grouped table looks like now

  A group row is a full row of cells, not a banner. The grid injects its own
  **hierarchy column** — left-pinned, first, labelled with the group keys in
  nesting order, and absent from the column-order drawer — and the group's label
  sits there indented by depth. Every other column renders that group's selected
  aggregate under its own header, or an em dash at reduced opacity where no
  aggregate was selected. A data column that is currently a group key renders
  blank on its detail rows, because the group row above already states it.

  Three things follow that were not previously possible: a group row's cells are
  ordinary `role="gridcell"` cells, so the roving tab stop reaches them; a
  subtotal has somewhere to put its measures; and every row of a grouped body
  exposes the same cell count.

  ## Rollup

  `TableGroupingState` gains a `mode` — `flat` (today's single grouping set) or
  `rollup` (one set per prefix of the key list, plus the grand total). It travels
  in the `grouping` search param, is chosen in the settings drawer's Grouping tab,
  and reaches the query descriptor. **`flat` is the default and is omitted from
  the param**, so a link written before this release still reads and a table left
  on the default emits the string it always did.

  Under a rollup, a real data NULL and a structural subtotal are textually
  identical and only `GROUPING()` separates them. The grid tells them apart by
  depth and label: a real NULL renders at its own child depth with the key's own
  label, while the subtotal renders one level shallower, in bold, as
  `<level> total`. The grand total is the row with no key at all.

  An aggregated cell whose column carries an active filter now renders an
  indicator. A `WHERE` filter runs before aggregation, so a total over a filtered
  column covers only the rows that survived it — correct SQL, and a number that
  lies by omission unless the cell says so.

  ## `@lcabrera/server`: the ordering, and one refusal

  `buildGroupOrderByClause` splices an aggregate sort into the **innermost** level
  — after `GROUPING(kₙ)`, ahead of `kₙ`'s own value term, which stays last as the
  tiebreak. Appending it after every key term, which is what this replaces, emits
  a term that can never fire: within a grouping set the key columns already
  identify the row, so the sort was accepted, emitted and dead.

  An aggregate entry listed **ahead of** a key entry now throws at construction
  rather than being reordered behind it. Ranking parents by their own totals needs
  the parent's aggregate on the child row (`sum(…) OVER (PARTITION BY k₁)`) and is
  not expressible here; a refusal is the only answer that cannot be mistaken for
  having worked.

  A single flat grouping set still emits ordering identical to
  `buildOrderByClause`'s, and no `NULLS` keyword is emitted in any mode.

  ## Migration

  **`TableGroupingState` gains a required `mode`.** Every construction site is a
  compile error naming the field. A consumer that has never wanted rollup adds
  `mode: 'flat'`, which reproduces the previous behaviour exactly.

  **`TableGroupRowSummary` gains a required `isSubtotal`,** and `path` now holds
  only the keys a row's grouping set actually grouped by. A route building
  summaries by hand sets `isSubtotal: false` and keeps its full path to reproduce
  the previous behaviour; a route decoding a rollup drops the rolled-up keys from
  `path` and sets the flag from the mask. `getTableGroupRowSummary` refuses a
  summary without the flag, and — deliberately — now **accepts an empty `path`**,
  which it previously refused: that is the grand total, the one row a rollup exists
  to produce.

  **`TableGroupHeaderRow` is deleted.** It rendered the banner and has no
  surviving configuration; a group row is now rendered by `TableBodyRows` through
  the same cell pipeline every other row takes. It was a private delegate and was
  not exported from the package root.

  **`deriveColumnViewState` and `getPinnedDerivedColumnsState` take a required
  `groupingKeys`.** Both are exported from `@lcabrera/ui`; a caller that does not
  group passes `[]`. It is required rather than defaulted so that a re-derivation
  which forgets it is a compile error instead of a hierarchy column that silently
  disappears on the next pin or hide.

  **A grouped route's loader meta gains `groupingMode`,** written by
  `createTableRouteLoader`. A hand-written loader that omits it gets `flat`.

- 4912086: `@lcabrera/server` gains `selectGroupedRows`
  (`@lcabrera/server/db/select-grouped-rows.util`) — the analytical sibling of
  `selectRows`, and the one place the grouped-read halves meet a connection.

  It resolves what each group key and aggregate column may do
  (`getColumnGroupingCapabilities`, one catalogue round trip), builds the
  `GROUP BY GROUPING SETS` query from that answer (`buildGroupQuery`), and runs it.

  Composing it this way is what keeps ADR-058's gates enforceable. `buildGroupQuery`
  is pure and takes the capability map as data, so a caller wiring the two halves
  together itself is one hand-written map away from authorizing a group key the
  catalogue refused. There is now a single entry point that cannot be handed one.

  The result carries `aggregates`, `keys`, `groupingSetMasks` and `maskAlias`
  beside the rows, because a grouped row cannot be decoded without them: an
  aggregate's alias is derived from its function and column, and the `GROUPING()`
  mask's bit positions are relative to the key order.

  `tx` threads through **both** round trips, so a caller that needs the capability
  answer and the query it authorizes to see one snapshot passes a transaction and
  gets it. Omitted, each runs on the pool — correct for a read, and no connection is
  held for a caller that will not reuse it.

  Additive only — no existing export changes.

- ed65f36: `@lcabrera/server` gains `resolveQuerySort`
  (`@lcabrera/server/sort/resolve-query-sort.util`) and the `ColumnSort` shape it
  accepts (`@lcabrera/server/sort/sort.types`) — the sort half of the boundary
  `filters/` already owns for column filters.

  Every endpoint built on `selectRows` has to bridge the same gap: a paginated
  request carries `{ columnKey, direction }` rules, and the query builders take
  `{ column, direction }`. Renaming that is two lines, which is exactly why each
  new endpoint rewrote it, and why the interesting half kept being left out.

  The interesting half is the **non-empty guarantee**. A paginated read with no
  ORDER BY leaves row order unspecified, so pages repeat and skip rows whenever
  the planner changes its mind between requests — it presents as data corruption
  and reproduces only under load. `resolveQuerySort` substitutes the endpoint's
  fallback when the request sorted by nothing, and throws when that fallback is
  itself empty, at the one place that can see both inputs. A hand-rolled `.map()`
  returns `[]` and reaches the database.

  `ColumnSort` is restated rather than imported from `@lcabrera/api`, whose
  `PaginatedSort` is structurally the same: both it and `@lcabrera/ui` are
  browser-safe, this package's graph includes the Postgres driver, and an import
  across that line is the edge ADR-038 splits the packages to prevent and ADR-039
  refuses to reintroduce. Structural typing means a sort built by either package
  is assignable with no adapter. The one deliberate difference is that `direction`
  is required here — an ORDER BY entry has nothing to emit without it, so the
  default belongs where the request is parsed.

  Distinct from `@lcabrera/ui`'s `toQuerySort`, which sanitizes a typed
  `SortingState` on the client and may legitimately yield an empty sort; this is
  the server-side edge that must not.

  Additive only — no existing export changes.

## 0.2.0

### Minor Changes

- c010a6e: Make `SELECT DISTINCT` a generic capability instead of a dropdown-specific one.

  - `SelectQueryDescriptor` gains `distinct?: boolean`, so `buildSelectQuery` / `selectRows` emit `SELECT DISTINCT` over a list of columns with the usual filters/sort/pagination. `buildDistinctQuery` and the new `selectDistinctRows` are thin wrappers over them (kept for readability), no longer locked to a single aliased column.
  - New `isNotNull` comparison operator (`QueryFilter` is now a discriminated union — unary operators carry no value).
  - New `selectFilterOptions` helper: the filter-dropdown specialization built _on top of_ `selectDistinctRows` — one column's distinct, non-empty (empty dropped only for `text` via `ColumnType`), ordered values as a `{ values, hasMore }` page.

  Removes the previous single-purpose `selectDistinctValues` / `buildDistinctValuePredicate` (`buildDistinctQuery` no longer aliases to `value`, bakes in a predicate, or restricts to one column).

- a649b31: Add the `getRowsCount` executor — the count sibling of `getMaxValue`. It runs
  `buildCountQuery` on the pool singleton and returns the matching row count,
  requiring an explicit `column` (typically the primary key) so a total is never
  an ambiguous `count(*)`. Pass it the same `filters`/`allowedColumns` as the data
  query and a page can never drift from its total.
- fbf9d05: Add opt-in keyset ("seek") pagination to the SELECT builder. Pass
  `SelectQueryDescriptor.cursor` — the sort-key tuple of the last row of the
  previous page, plus the column that makes the sort a total order — and
  `buildSelectQuery` resumes strictly after that row in O(limit) instead of walking
  and discarding `offset` rows. Omit it and nothing changes: `OFFSET` remains the
  default, and an offset query's SQL is byte-identical to before.

  The emitted predicate is a NULL-aware lexicographic comparison rather than the
  compact `(a, b) > ($1, $2)` row form, which cannot express mixed sort directions
  and silently stops a scroll at the first NULL in a sortable nullable column. A
  cursor the builder cannot resume correctly — no sort, a tuple that does not match
  it, or one not ending on a non-null unique column — throws at construction time,
  the same posture as refusing an unfiltered UPDATE. See ADR-052.

- 536341c: Harden the persistence layer: typed DB errors, a transaction seam, and a tuned pool.

  **Typed errors (new `./errors/*` subpaths).** `mapDbError` translates a driver
  rejection into `UniqueConstraintViolationError` (`23505`),
  `ForeignKeyViolationError` (`23503`) or `PersistenceError`, all sharing one base
  class so a single `instanceof PersistenceError` catches every translated failure.
  Every executor now applies it, so a `pg` message — which names tables, columns and
  indexes, and whose `detail` line quotes the offending values — no longer escapes
  the package. The original rejection stays on `Error.cause` for server-side logging,
  and `fields.constraint` / `fields.column` / `fields.code` are carried so a consumer
  can route a violation to the right form field. `hasPostgresErrorCode` is exported
  for a SQLSTATE this package does not name.

  **Note for anyone matching on error text:** a rejection from an executor now
  carries our message, not the driver's. Branch on the error type or
  `fields.constraint` instead.

  **Transactions.** `withTransaction({ run })` borrows one pooled connection and
  runs a callback inside BEGIN/COMMIT/ROLLBACK, always releasing it;
  `runInTransaction({ client, run })` does the same over a connection the caller
  owns. A failed ROLLBACK no longer masks the error being unwound. Every executor
  accepts an optional `tx` (`ExecutorOptions` in the new `./db/db.types` subpath) and
  falls back to the pool singleton when it is omitted, so existing callers are
  unchanged.

  **Pool tuning.** `DB_POOL_MAX`, `DB_CONNECTION_TIMEOUT_MS`, `DB_IDLE_TIMEOUT_MS`
  and `DB_STATEMENT_TIMEOUT_MS` join the shared env schema — optional, coerced, with
  defaults that bound the two cases pg leaves unbounded (connection acquisition and
  statement duration). An environment that predates them boots unchanged.

  See ADR-050 and ADR-051.

## 0.1.1

### Patch Changes

- 287eb48: Add and update package READMEs.

  npm renders `README.md` as the package page, and `@lcabrera/api`,
  `@lcabrera/server` and `@lcabrera/ui` had none — all three pages were empty. Each
  now covers what the package is, how to install it, every subpath export, and
  worked examples.

  `@lcabrera/ui`'s leads with the constraint a consumer hits first: it ships
  TypeScript source rather than a compiled bundle, so the bundler must compile it
  and run StyleX over it.

  `@lcabrera/utils`'s install step told readers to use `workspace:*`, which only
  resolves inside this repo; its export table had also drifted four entries behind
  the `exports` map.

  A README only reaches npm with a release, so this is a patch across all four.

## 0.1.0

### Minor Changes

- First public release.

  `@lcabrera/ui` ships React 19 components — Table, Form, Modal, Tooltip and the
  rest — styled with StyleX and built for React Router 7 loaders and actions.
  `@lcabrera/api` is the browser-safe fetch layer, `@lcabrera/server` the Node-only
  Postgres and crypto helpers, and `@lcabrera/utils` the pure helpers underneath
  both.

  These target one stack deliberately: React 19, React Router 7, StyleX, the React
  Compiler, and `pg` on the server. They are not framework-agnostic and do not try
  to be.

  `api`, `server` and `utils` are published as compiled `dist` with type
  declarations. `ui` ships TypeScript source on purpose — StyleX derives every
  custom-property name from the source path, so a consumer's own StyleX plugin has
  to compile it.
