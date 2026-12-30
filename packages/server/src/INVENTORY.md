# Artifact Inventory (`@lcabrera/server`)

Before creating anything new, check this inventory. If something here does
the job — or could do it with a small enhancement to make it more generic —
**prefer enhancing the existing artifact** over creating a new one.

Only files listed in `package.json`'s `exports` map are the package's
public surface; everything else here is an implementation detail, tested
individually but imported only within its own folder.

---

## `src/db/`

See `db/ARCHITECTURE.md` for the pure (`query-builder/`) vs impure (execution)
split this folder is built around.

| Artifact                        | Location                                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `readEnvConfig`                 | `db/env.schema.ts`                            | Zod schema + parser for the required `DB_*` credentials plus the optional, defaulted tuning keys (pool max, connection/idle/statement timeouts, the grouped-read statement timeout, and `DB_PIVOT_MAX_DISTINCT`)                                                                                                                                                                                                                                                                                                                                        |
| `readGroupStatementTimeoutMs`   | `db/env.schema.ts`                            | Just `DB_GROUP_STATEMENT_TIMEOUT_MS`, picked off the same schema — read per grouped read, so it must not require the credential keys it does not use                                                                                                                                                                                                                                                                                                                                                                                                    |
| `readPivotMaxDistinct`          | `db/env.schema.ts`                            | Just `DB_PIVOT_MAX_DISTINCT`, picked off the same schema — the process default an app passes through as `columnAxis.maxDistinct`; the builder will not invent a ceiling if the caller omits it                                                                                                                                                                                                                                                                                                                                                          |
| `getPool`                       | `db/get-pool.util.ts`                         | Lazily-initialized `pg.Pool` singleton, one per Node process, built from those tuning keys; its own `error` listener turns an idle-connection failure into a process warning instead of a crash                                                                                                                                                                                                                                                                                                                                                         |
| `closePool`                     | `db/get-pool.util.ts`                         | Tears down the pool singleton (test teardown)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `withTransaction`               | `db/with-transaction.util.ts`                 | Borrows a pooled connection and runs a callback inside BEGIN/COMMIT/ROLLBACK, always releasing it — thread its `tx` through every executor in the sequence (ADR-051)                                                                                                                                                                                                                                                                                                                                                                                    |
| `runInTransaction`              | `db/run-in-transaction.util.ts`               | The same BEGIN/COMMIT/ROLLBACK over a connection the **caller** owns; opens and closes nothing (the migration runner's case)                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `withTenant`                    | `db/with-tenant.util.ts`                      | `withTransaction` with `app.tenant_id` set through `set_config(…, true)`, so it ends with the transaction; refuses a missing or non-uuid `tenantId` before it borrows a connection                                                                                                                                                                                                                                                                                                                                                                      |
| `withActor`                     | `db/with-actor.util.ts`                       | `withTenant` plus `app.actor_id` and `app.actor_kind`; refuses an invalid actor or tenant before it borrows a connection                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `setActor`                      | `db/set-actor.util.ts`                        | Sets the tenant and the actor on a transaction the caller holds; throws rather than switch a transaction that already runs for another tenant                                                                                                                                                                                                                                                                                                                                                                                                           |
| `setTenant`                     | `db/set-tenant.util.ts`                       | Private. The one `set_config('app.tenant_id', $1, true)`, refused in the same statement when another tenant is set. Used by `withTenant` and `setActor`                                                                                                                                                                                                                                                                                                                                                                                                 |
| `DAY_TEXT_TYPES`                | `db/db.constants.ts`                          | The driver's type parsers with a `date` kept as its day, `YYYY-MM-DD`, for the `types` of `selectRows` and `selectGroupedRows`; the table-page reader reads with it                                                                                                                                                                                                                                                                                                                                                                                     |
| `toDayText`                     | `db/to-day-text.util.ts`                      | A `date` column, read as midnight in the server's zone, as its day `YYYY-MM-DD`; an empty text for `null`. For a `Date` already read; a read whose rows leave the server takes `DAY_TEXT_TYPES`                                                                                                                                                                                                                                                                                                                                                         |
| `toTenantId`                    | `db/to-tenant-id.util.ts`                     | Private. A `RangeError` unless the tenant id is a uuid; returns it lowercased                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `assertActor`                   | `db/assert-actor.util.ts`                     | Private. A `RangeError` unless the actor's kind is one of the four and a `user` id is a uuid                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `resolveTenant`                 | `db/resolve-tenant.util.ts`                   | The id of the row of the caller's tenants table whose `key` is `TENANT_KEY` — called once at startup by a single-tenant process; fails on a missing key or row                                                                                                                                                                                                                                                                                                                                                                                          |
| `readTenantKey`                 | `db/env.schema.ts`                            | `TENANT_KEY`, trimmed and required, from its own schema so `readEnvConfig` and the pool never need it                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ExecutorOptions`               | `db/db.types.ts`                              | The optional `tx` seam every executor accepts, plus `TransactionClient` (pg's `ClientBase`) and the `Actor`/`ActorKind` shapes — kept off the pure `query-builder/` descriptors on purpose                                                                                                                                                                                                                                                                                                                                                              |
| `RowValues`                     | `db/db.types.ts`                              | A row type as the values that write it: a nullable column is optional and takes `undefined`, which `insertRow` and `updateRows` write as NULL                                                                                                                                                                                                                                                                                                                                                                                                           |
| `selectRows`                    | `db/select-rows.util.ts`                      | Builds a `SelectQueryDescriptor` and runs it on the pool — the one place a row read meets `getPool`. A read with `joins` and no `relations` reads the relation map first                                                                                                                                                                                                                                                                                                                                                                                |
| `selectDistinctRows`            | `db/select-distinct-rows.util.ts`             | `selectRows` + `distinct: true` — deduplicated rows over the same descriptor                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `selectGroupedRows`             | `db/select-grouped-rows.util.ts`              | Resolves the group keys' and aggregate columns' capabilities, builds the `GROUPING SETS` query from that answer and runs it — the analytical sibling of `selectRows`, returning the decode metadata beside the rows. Checks depth before any round trip, and runs inside a transaction carrying its own `statement_timeout` (ADR-066). When `columnAxis` is set, discovers distinct values then emits one `FILTER` aggregate per value (ADR-123)                                                                                                        |
| `selectColumnAxisValues`        | `db/select-column-axis-values.util.ts`        | Private. Capped `SELECT DISTINCT` of one column, same filters as the grouped read, refusing past `maxDistinct` by name. `assertColumnAxisMaxDistinct` (`assert-column-axis-max-distinct.util.ts`) runs first so a zero ceiling never becomes `LIMIT`. `toColumnAxisDiscoveryLimit` (`to-column-axis-discovery-limit.util.ts`) is the DISTINCT `LIMIT`: min(caller ceiling, heap fit) + 1, with the unexpanded `count(*)` reserved as a fixed attribute rather than multiplied by axis values. SQL NULL becomes `undefined`. Used by `selectGroupedRows` |
| `setStatementTimeout`           | `db/set-statement-timeout.util.ts`            | Private. `set_config('statement_timeout', $1, true)` — parameterised and transaction-scoped, with `tx` **required** rather than optional                                                                                                                                                                                                                                                                                                                                                                                                                |
| `selectFilterOptions`           | `db/select-filter-options.util.ts`            | Filter-dropdown read over `selectDistinctRows`: one column's distinct, non-empty (empty dropped only for `text`), ordered values → `{ values, hasMore }`. Pair it with `resolveFilterOptionsSource` (`filters/resolve-filter-options-source.util.ts`) when the schema/table arrive on a request                                                                                                                                                                                                                                                         |
| `insertRow`                     | `db/insert-row.util.ts`                       | Builds + runs an `InsertQueryDescriptor`; defaults `RETURNING *`, returns the inserted row(s)                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `updateRows`                    | `db/update-rows.util.ts`                      | Builds + runs an `UpdateQueryDescriptor`; defaults `RETURNING *`, returns the updated row(s)                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `deleteRows`                    | `db/delete-rows.util.ts`                      | Builds + runs a `DeleteQueryDescriptor`; defaults `RETURNING *`, returns the deleted row(s)                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `getMaxValue`                   | `db/get-max-value.util.ts`                    | Runs `buildMaxValueQuery` and returns the numeric `MAX(col)` (0 if empty) — generic "next id" for id assignment                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `getRowsCount`                  | `db/get-rows-count.util.ts`                   | Runs a `count: true` read and returns the row count; requires an explicit `column` (never `count(*)`) — pass the data query's filters so a page and its total share them                                                                                                                                                                                                                                                                                                                                                                                |
| `getColumnGroupingCapabilities` | `db/get-column-grouping-capabilities.util.ts` | Per column: may it be a group key (and if not, which of five reasons), and which aggregates are legal for its real Postgres type — one catalogue round trip, ADR-058                                                                                                                                                                                                                                                                                                                                                                                    |
| `getForeignKeyRelations`        | `db/get-foreign-key-relations.util.ts`        | The relation map a read with `joins` is built against: every foreign key declared on the base target and on the tables its keys reach, as deep as the join chain — one catalogue round trip, ADR-143                                                                                                                                                                                                                                                                                                                                                    |
| `resolveReadRelations`          | `db/resolve-read-relations.util.ts`           | Private. The relation map a read needs: the caller's, none for a read without `joins`, or `getForeignKeyRelations` otherwise. Used by `selectRows`, `getRowsCount` and `selectGroupedRows`                                                                                                                                                                                                                                                                                                                                                              |
| `getReadGroupingCapabilities`   | `db/get-read-grouping-capabilities.util.ts`   | Private. `getColumnGroupingCapabilities` per source a grouped read names, with a joined column's entry keyed `<alias>.<column>`. Used by `selectGroupedRows`                                                                                                                                                                                                                                                                                                                                                                                            |
| `readInOrder`                   | `db/read-in-order.util.ts`                    | Private. Runs async reads one after another and answers their results in order, for reads that share one client                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### `src/db/query-builder/` — see its own `ARCHITECTURE.md`

Generic, schema/table-agnostic SQL builder for the common read **and** write
shapes. A read may join along a declared foreign key (ADR-143).

- **Reads:** `buildReadQuery` (`build-read-query.util.ts`) is the one query entry
  point. A single descriptor carries fields, filters, sort, pagination
  (`limit`/`offset`, or a keyset `cursor`, ADR-052), `distinct`, `count: true`
  for a total, or `aggregates`/`grouping`/`keys` for a grouped read, and the
  return type follows the shape. `joins` and `relations` reach further tables,
  and a grouped read takes `groupFilters` (ADR-143). It composes the private `buildRowsRead`
  (`build-rows-read.util.ts`), `buildCountRead` (`build-count-read.util.ts`) and
  `buildGroupedRead` (`../group-query-builder/build-grouped-read.util.ts`).
  `buildSelectQuery`, `buildDistinctQuery`, `buildCountQuery` and
  `buildGroupQuery` stay exported and `@deprecated`. Each calls the private builder
  for its own shape, so it never dispatches on `count` or `grouping`.
- **Writes:** `buildInsertQuery` (`build-insert-query.util.ts`), `buildUpdateQuery`
  (`build-update-query.util.ts`), `buildDeleteQuery` (`build-delete-query.util.ts` —
  update/delete require ≥1 filter, never build an unfiltered mutation), and
  `buildMaxValueQuery` (`build-max-value-query.util.ts` — `COALESCE(MAX(col), 0)`
  for id assignment).

plus the shared `query-builder.types.ts` types. Every other file in that
folder (`assertSafeIdentifier`, `assertColumnAllowed`, `assertKeysetCursor`,
`appendFilterClause`, `toFilterComparison`, `toAccentFreeSql`, `appendComparisonClause`, `buildWhereClause`,
`buildKeysetClause`, `buildKeysetBranch`, `buildKeysetComparison`,
`resolveSortEntries`, `toSortExpression`, `toSortText`, `toDefaultNullPlacement`, `assertCollationName`, `buildSortClause`,
`buildReturningClause`, `buildOrderByClause`, `buildOptionalNumericClauses`,
`quoteIdentifier`, `resolveReadScope`, `resolveJoinRelation`, `buildJoinClause`,
`resolveColumnReference`, `buildProjectedColumn`, `toColumnName`,
`isSameColumnReference`, `buildForeignKeyRelationsQuery`) is a private,
individually-tested implementation detail composed by those builders —
import them directly only from within `db/`, or `assertSafeIdentifier` and
`quoteIdentifier` from `sessions/`, for a statement the builders cannot express.

### `src/db/group-query-builder/` — see its own `ARCHITECTURE.md`

The pure half of grouped reads, sibling to `query-builder/` and equally
DB-free. It has two halves; reads reach the emission half through
`buildReadQuery`.

**Legality (ADR-058).** `resolveColumnCapability`
(`resolve-column-capability.util.ts`) composes `resolveAnalyticalRole` (Gate 1,
from `pg_type.typcategory`), `buildColumnCapabilitiesQuery` (Gate 2, one
bound-parameter catalogue query), `resolveDistinctEstimate` and
`toRoleAggregates`. Run it through `getColumnGroupingCapabilities` above rather
than by hand.

`resolveAnalyticalRole` composes `isIdentifierType`
(`is-identifier-type.util.ts`), which carries the named identifier types the
category derivation would otherwise get wrong (`uuid`, `inet`, `interval` —
ADR-058, #599). The refusal side is `refuseGroupKey` (`refuse-group-key.util.ts`),
which applies the refusal rules **in priority order** so a rejected column gets
exactly one message and it is the most useful one, answering `undefined` when the
column may be a key. It composes `isUniqueIsh` (`is-unique-ish.util.ts`) — a
column with about as many distinct values as the table has rows, which groups to
one row per row and is the likeliest user mistake, so it earns its own message.

**A temporal key's granularity** ([ADR-084](../../../docs/decisions/ADR-084-a-group-key-carries-its-granularity.md)).
`resolveColumnPeriods` (`resolve-column-periods.util.ts`) answers which
granularities a column may be grouped at, and is what a surface reads **instead
of** `canGroup` for a date: one group per calendar day is exactly the tree the
guard refuses, while a month clears it comfortably. It gates on
`isPeriodCapableType` (`is-period-capable-type.util.ts`) and then runs the same
`refuseGroupKey` ladder with `resolvePeriodDistinctEstimate`
(`resolve-period-distinct-estimate.util.ts`) substituted — so role, equality and
the unique-ish rule do not become negotiable because a granularity was asked for.
That estimate is bounded twice, by the raw distinct count and by the column's
`pg_stats` histogram range, because neither alone is enough.
`resolveGroupKeyExpression` (`resolve-group-key-expression.util.ts`) is the SQL
side: one spelling of the truncation for all four places it appears, with
`timestamptz` pinned to a stated zone rather than the session's: UTC, or the
key's entry in the descriptor's `timeZones`, which `resolveGroupKeyColumns` binds
as a parameter ahead of every other one, so the same `$n` names it in each place.

**Emission (ADR-059).** `buildGroupedRead` (`build-grouped-read.util.ts`) turns a
`GroupQueryDescriptor` into `GROUP BY GROUPING SETS` with a variadic
`GROUPING()` mask, and is reached through `buildReadQuery`. It takes the capability
map the legality half resolved and refuses anything the catalogue turned down,
which is how a pure function enforces ADR-058. Everything it composes
(`expandGroupingSets`, `expandCubeSets`, `toGroupingSetMask`, `assertGroupKeys`,
`assertGroupAggregates`, `assertGroupAliases`, `assertColumnAxis`,
`assertColumnAxisKey`, `assertColumnAxisMaxDistinct`, `assertGroupSort`,
`resolveAggregateAlias`,
`expandColumnAxisAggregates`, `toColumnAxisAlias`, `isUnexpandedLeadingCount`,
`toExpandingMeasureCount`, `buildAggregateProjection`,
`buildGroupingSetsClause`, `buildGroupOrderByClause`, `collectCapabilityColumns`,
`resolveGroupKeyColumns`, `assertGroupFilters`, `buildHavingClause`)
is a private,
individually-tested implementation detail — import those directly only from
within `group-query-builder/`.

Two of those are worth naming for what they own. `expandCubeSets`
(`expand-cube-sets.util.ts`) produces every subset of the keys in the order
`CUBE(k₁, …, kₙ)` emits them, which is the lattice `rollup`'s prefix expansion is
not. `assertGroupSort` (`assert-group-sort.util.ts`) holds every rule a grouped
`ORDER BY` clears before a single term is emitted, so an unorderable request is
refused at construction rather than emitting a term that orders nothing.

**Execution.** `selectGroupedRows` (`db/select-grouped-rows.util.ts`) is what
joins the two halves to a connection: it resolves the capabilities, builds, and
runs. Reach for it rather than for a grouped `buildReadQuery` directly.

**Guard rails (ADR-066).** `resolveGroupGuardRails`
(`resolve-group-guard-rails.util.ts`) is the third half, called from
inside `buildGroupedRead` after the legality gates: it estimates the result over
the sets that will be emitted, refuses or warns against the two thresholds, and
settles the `LIMIT`. `assertGroupDepth` (`assert-group-depth.util.ts`) is split
out of `assertGroupKeys` so the executor can run it **before borrowing a
connection**, and `assertGroupRowBackstop` (`assert-group-row-backstop.util.ts`)
is the post-execution half — a result that reached the guard's own ceiling is
refused rather than returned truncated. Everything they compose
(`estimateGroupCardinality`, `assertGroupCardinality`, `resolveGroupRowLimit`,
`resolveWidestGroupKey`, `assertGroupColumn`) is private to the folder.
`assertGroupColumn` is the one worth knowing about: it wraps the two assertions
shared with `query-builder/` so an allow-list or identifier refusal of a group
column is a `GroupingRefusedError` with reason `unknown-column`, like every other
grouping refusal, rather than the `QueryRefusedError` or bare `Error` those
assertions throw on their own.

`group-query-builder.constants.ts` holds every constant the folder owns —
including the closed `AggregateFn` → SQL map, the depth cap, the warn/refuse row
thresholds and the identifier limit — and `group-query-builder.types.ts` holds the shared types. Both are
reachable through the package's `exports`, because `@lcabrera/ui` duplicates the
depth cap and the aggregate vocabulary rather than depending on this Node-only
package ([ADR-039](../../../docs/decisions/ADR-039-duplicate-over-undeclared-edges.md)),
and the app that depends on both pins the two together in
`groupingContract.test.ts`.

### `src/db/olap/` — see its own `ARCHITECTURE.md`

The read half of the same protocol `group-query-builder/` writes, and the
translation back out of it. Pure and DB-free like its two siblings.

**Decoding a grouped read.** `toGroupRow` (`to-group-row.util.ts`) turns one row
into the group summary a grid renders, reading the `GROUPING()` mask to tell a
subtotal from a real NULL — the two are textually identical and nothing else
separates them. It composes `toGroupLabel` (`to-group-label.util.ts`), which
formats a key against the closed dimension vocabulary
([ADR-058](../../../docs/decisions/ADR-058-grouping-legality-by-analytical-role.md))
and answers `(empty)` rather than guessing at anything outside it — and
`toGroupPeriodLabel` (`to-group-period-label.util.ts`), which heads a truncated
key by its period (`2021-Q2`) rather than by the instant it starts, reading the
value back in the frame it was truncated in — a key's own zone through
`toZonedCalendarDay` (`to-zoned-calendar-day.util.ts`), the calendar day an
instant falls on there.

**Issuing and decoding the read as one pair.** `toGroupAggregates` and
`decodeGroupedRows` (`decode-grouped-rows.util.ts`) are the two halves of the
`count(*)`-first convention — the position one puts the count in is the position
the other skips, and nothing in the type system relates them, so they live in one
module for the reason ADR-082 keeps an encoder beside its parser. A column axis
is the exception: expansion makes selected length unequal to requested, and
`decodeAxisAggregates` (`decode-axis-aggregates.util.ts`) carries each emitted
alias and axis value through so the grid can key cells by alias.
`decodeRequestedAggregates` (`decode-requested-aggregates.util.ts`) is the 1:1
half. `isUnexpandedCount` (`is-unexpanded-count.util.ts`) is the leading
`count(*)` the axis expansion leaves alone; a wide list that expanded it
throws the same `count(*)`-first error the narrow path already throws. `toGroupSort` sits with them: it
derives the grouped `ORDER BY` from the table's own sort, one term per key in
nesting order, dropping a sort on any column a grouped result has no values of.

**Drilling back down.** `toDrillRead` (`to-drill-read.util.ts`) turns a group row
into the paginated read of the rows underneath it, or a typed refusal for a
grand total, a subtotal or an incomplete path
([ADR-079](../../../docs/decisions/ADR-079-drilling-from-a-group-to-its-rows.md)).
The route's primary key and page ceiling are arguments — only the route knows
them — which is the whole of what a caller supplies. `resolveDrillRefusal`
(`resolve-drill-refusal.util.ts`) is the refusal half on its own, so a route can
ask before it pays: every reason is a property of the row and the applied keys,
none of them needs the catalogue, and `toDrillRead` asks through the same
function. A **truncated** key becomes
a half-open range rather than an equality, since the group's value is a period
start no row holds; `advanceGroupPeriod` (`advance-group-period.util.ts`)
computes the upper bound by calendar arithmetic, `advanceZonedGroupPeriod`
(`advance-zoned-group-period.util.ts`) writes it for a key truncated in a named
zone as the next period's midnight there, `YYYY-MM-DD 00:00:00 <zone>`, the form
a date filter's bound takes, and `toGroupKeyTruncations`
(`to-group-key-truncations.util.ts`) is where the requested granularity meets the
catalogue fact and the key's zone that decide which frame that arithmetic runs in
([ADR-084](../../../docs/decisions/ADR-084-a-group-key-carries-its-granularity.md)).

`resolveGroupRead` (`resolve-group-read.util.ts`) is the whole decision above it:
a request that may name a group, as the read to run. It reads the token out of
the search params, refuses an unreadable one rather than falling through to the
unscoped read, applies the translation and positions the page, and carries the
refusal messages so every consumer says the same thing about a subtotal. A route
supplies its page ceiling, its tiebreaker column and the catalogue lookup, and
nothing else
([ADR-087](../../../docs/decisions/ADR-087-a-group-opens-its-rows-in-a-route.md)).

`resolveGroupRestriction` (`resolve-group-restriction.util.ts`) is the other half
of that request: what **restricts** the rows it is answered with, as one
`{ columnKey, label, value }` entry per group key, outermost first, for a surface
that has to state it. It refuses on the same conditions as `resolveGroupRead`, in
the same order — the param's presence, then `parseDrillGroup`, then
`resolveDrillRefusal` — and draws its sentence from the same `olap.constants.ts`
map, so a panel and a grid answering one request cannot say different things
about it. That is asserted by a contract test rather than by this sentence: the
`agrees with resolveGroupRead on every refusal` block in
`resolve-group-restriction.util.test.ts` drives both over the same requests and
fails if either side gains a reason the other does not have. Values are read back
out of the token, which carries raw ones because `encodeDrillGroup` drops the
group row's formatted label on purpose; a truncated key is formatted through
`toGroupPeriodLabel`, so it reads as the period the row was keyed by rather than
the instant underneath it
([ADR-094](../../../docs/decisions/ADR-094-a-scoped-table-states-its-restriction-and-opens-declared.md)).

All of this lived in route code until
[ADR-082](../../../docs/decisions/ADR-082-the-olap-seam-lives-in-the-packages.md);
none of it ever referenced an order. The drill request's wire codec is the one
piece that is **not** here: it is `@lcabrera/api`'s `olap/`, because the encoder
runs in the browser.

---

## `src/errors/`

This package's typed error vocabulary: translated `pg` rejections, so no consumer
ever sees a raw driver message and none has to hand-roll SQLSTATE detection
([ADR-050](../../../docs/decisions/ADR-050-server-error-translation-and-result-contract.md)),
plus the refusals the package raises itself
([ADR-066](../../../docs/decisions/ADR-066-grouping-guard-rails-and-per-query-timeout.md)).
The executors apply `mapDbError` for you — reach for it directly only when you run
SQL through `getPool` yourself.

| Artifact                         | Location                                      | Description                                                                                                                                                                                                                                                |
| -------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mapDbError`                     | `errors/map-db-error.util.ts`                 | `23505` → `UniqueConstraintViolationError`, `23503` and `23001` → `ForeignKeyViolationError`, `57014` → `QueryCanceledError`, else `PersistenceError`; a translated error or a `QueryRefusedError` comes back unchanged                                    |
| `PersistenceError`               | `errors/persistence.error.ts`                 | Base translated failure: a safe message of ours, the driver rejection on `cause`, pg's routing fields on `fields`                                                                                                                                          |
| `UniqueConstraintViolationError` | `errors/unique-constraint-violation.error.ts` | `23505` — `fields.constraint` names the index, which is the consumer's key for routing to a form field                                                                                                                                                     |
| `ForeignKeyViolationError`       | `errors/foreign-key-violation.error.ts`       | `23503` — a missing parent and a parent still referenced share the code, and `fields.constraint` does not tell them apart. Also `23001`, a delete or update `RESTRICT` refused, or a trigger's own refusal, with the general message                       |
| `QueryCanceledError`             | `errors/query-canceled.error.ts`              | `57014` — the statement was stopped early. Named for the SQLSTATE, because `pg_cancel_backend` raises it as well as `statement_timeout`                                                                                                                    |
| `GroupingRefusedError`           | `errors/grouping-refused.error.ts`            | A grouped read this package refused. Extends `QueryRefusedError` with the grouping `reason` vocabulary and the estimated rows                                                                                                                              |
| `LoginQueueFullError`            | `errors/login-queue-full.error.ts`            | `isLoginSecretValid` refused to start because its waiting line is full. Not a database error and says nothing about the account                                                                                                                            |
| `QueryRefusedError`              | `errors/query-refused.error.ts`               | The base of every refusal this package raises, carrying `reason`, `column` and `cause`. Thrown directly for a column outside `allowedColumns` or a keyset cursor that does not match its sort. **Not** a `PersistenceError` — nothing came from the driver |
| `toSerializableDbError`          | `errors/to-serializable-db-error.util.ts`     | Any of the above → `SerializableDbError`, the plain union a loader or action may return. The mandatory step at any edge (see below)                                                                                                                        |
| `hasPostgresErrorCode`           | `errors/has-postgres-error-code.util.ts`      | Narrows `unknown` to a pg rejection with a given SQLSTATE (e.g. `55000`), structurally so two copies of `pg` cannot defeat it                                                                                                                              |
| `PgErrorFields`                  | `errors/errors.types.ts`                      | The `code`/`column`/`constraint` a translated error carries. `detail` is excluded on purpose — it quotes the offending values                                                                                                                              |
| `GroupingRefusalReason`          | `errors/errors.types.ts`                      | The closed set of reasons a grouped read is refused, from `no-keys` to `row-limit-reached`                                                                                                                                                                 |
| `QueryRefusalReason`             | `errors/errors.types.ts`                      | The closed set of reasons a query is refused for what it named: `column-not-allowed` and the `keyset-*` cursor reasons                                                                                                                                     |
| `SerializableDbError`            | `errors/errors.types.ts`                      | `db-canceled` / `db-failed` / `grouping-refused` / `query-refused` / `unexpected` — plain data, no prototype, no `cause`                                                                                                                                   |

`readPgErrorFields` (`errors/read-pg-error-fields.util.ts`), `isQueryRefusalReason` (`errors/is-query-refusal-reason.util.ts`), `toGroupingRefused` (`errors/to-grouping-refused.util.ts`) and the SQLSTATE and refusal-message
constants (`errors/errors.constants.ts`) are private to this folder.

**These are classes, and server-only.** React Router single fetch strips
functions, so a class arrives at the client with no prototype and — because
`Error.message` is non-enumerable — no message either. Map one through
`toSerializableDbError` at the loader/action edge rather than returning it.

---

## `src/crypto/`

Credential hashing primitives, shared by **every** secret on the platform —
user passwords and API-token secrets alike. The three functions are exported
per-file in the `exports` map; the rest is private to this folder.

| Artifact             | Location                               | Description                                                                                                                                           |
| -------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hashSecret`         | `crypto/hash-secret.util.ts`           | scrypt hash of any secret for storage; `<saltHex>:<hashHex>`, fresh salt per call                                                                     |
| `isSecretHashValid`  | `crypto/is-secret-hash-valid.util.ts`  | Constant-time compare of a secret against a stored hash; false (never throws) if malformed                                                            |
| `isLoginSecretValid` | `crypto/is-login-secret-valid.util.ts` | Asynchronous check for a login: one scrypt run for a wrong secret, an unknown user and a malformed hash alike, at most 2 running and 32 waiting       |
| `parseSecretHash`    | `crypto/parse-secret-hash.util.ts`     | Splits a stored hash into salt and hash bytes; undefined if absent or malformed — private to this folder                                              |
| `createTaskQueue`    | `crypto/create-task-queue.util.ts`     | Runs a bounded number of tasks at once, lets a bounded number wait in order, and rejects the rest with `LoginQueueFullError` — private to this folder |
| `SCRYPT_*`           | `crypto/crypto.constants.ts`           | scrypt salt/key sizes — private to this folder; hashing and checking must agree, so they share one source                                             |
| `MAX_*_LOGIN_CHECKS` | `crypto/crypto.constants.ts`           | How many login checks run at once and how many may wait                                                                                               |

These deliberately say "secret", not "password" or "token": passwords
(`createUser`, `setUserPassword`, `authenticateUser`) and API-token secrets
(`issueApiToken`, `verifyApiToken`) are the same problem, and a single pair of
primitives keeps credential hashing to one shape and one audited
implementation. Do **not** reintroduce domain-named wrappers around
these: the `hashPassword`/`isPasswordValid`/`hashApiToken`/`isApiTokenValid`
pairs they replaced were themselves a duplication finding.

---

## `src/filters/`

The column-filter contract between the Table filter UI and the generic query
layer, plus the mappers that translate it to `QueryFilter[]` for the builders.
Table-agnostic — any table's filter state maps through `toQueryFilters`.

`@lcabrera/ui` declares its own copy of these shapes
(`packages/ui/src/types/filterOperators.types.ts`) rather than importing or
re-exporting `filters/filters.types`: it is browser-safe and may not depend on
this package
([ADR-038](../../../docs/decisions/ADR-038-public-package-topology-by-runtime.md)),
so the contract is duplicated rather than shared through an edge that only
resolves in-repo
([ADR-039](../../../docs/decisions/ADR-039-duplicate-over-undeclared-edges.md)).
What holds the two copies in step is a conformance test in a consumer of both
packages, feeding `@lcabrera/ui`-typed filters to `toQueryFilters` — drift fails
`typecheck`, not just the assertions. See `filters/ARCHITECTURE.md`.

| Artifact                     | Location                                        | Description                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `filters.types`              | `filters/filters.types.ts`                      | `BooleanFilter`/`ColumnFilter`/`DateFilter`/`NumberFilter`/`SelectFilter`/`TextFilter`, re-exported from `@lcabrera/api/filters/filters.types`; `ColumnFilterMapper` and `IgnoreAccents`                                                                                                                                                            |
| `resolveFilterOptionsSource` | `filters/resolve-filter-options-source.util.ts` | Authorizes a filter-options request against the caller's `schema.table` → column → `ColumnType` registry, ahead of any SQL: the source's `allowedColumns` + the column's type, or a refusal separating an unknown source from an unknown column. The question `selectFilterOptions` cannot answer for itself, because it takes schema/table as data |
| `mapColumnFilters`           | `filters/map-column-filters.util.ts`            | Private. The filters of a table as entries, each through the mapper of its column; a mapper that answers nothing drops the filter                                                                                                                                                                                                                   |
| `isAccentFreeColumn`         | `filters/is-accent-free-column.util.ts`         | Private. Whether `ignoreAccents` covers a column                                                                                                                                                                                                                                                                                                    |
| `toQueryFilters`             | `filters/to-query-filters.util.ts`              | Dispatches a `Record<column, ColumnFilter>` to the per-type mappers, flattening to `QueryFilter[]`; an optional `timeZones` map names the zone each date column's days start in, and `filterMappers` changes a column's filter first; `ignoreAccents` picks the columns whose text filters compare without accents                                  |
| `toDateQueryFilters`         | `filters/to-date-query-filters.util.ts`         | Date filter → `gte`/`lt` bounds on the starts of whole calendar days, in an optional time zone or the session's; a value that names no day is compared as it is                                                                                                                                                                                     |
| `toNumberQueryFilters`       | `filters/to-number-query-filters.util.ts`       | Number/currency filter → comparison ops; `between` → `gte`+`lte`                                                                                                                                                                                                                                                                                    |
| `toTextQueryFilters`         | `filters/to-text-query-filters.util.ts`         | Text filter → `ilike`/`notIlike` patterns and `eq`/`neq`; the patterns can ignore accents                                                                                                                                                                                                                                                           |
| `toSelectQueryFilters`       | `filters/to-select-query-filters.util.ts`       | Select/multi-select → `in`/`eq`/`neq` (multi-value `notEquals` → an AND of `neq`, i.e. NOT IN)                                                                                                                                                                                                                                                      |

See `filters/ARCHITECTURE.md`.

---

## `src/sort/`

The sort half of the same boundary: the request-sort shape a paginated client
sends (`{ columnKey, direction }` — structurally `@lcabrera/api`'s
`PaginatedSort`) and the mapper that turns it into the `QuerySort[]` the
builders consume. Table-agnostic; reach for it instead of rewriting the rename
in every endpoint.

| Artifact           | Location                          | Description                                                                                                                       |
| ------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `sort.types`       | `sort/sort.types.ts`              | `ColumnSort` — the `{ columnKey, direction }` request shape                                                                       |
| `resolveQuerySort` | `sort/resolve-query-sort.util.ts` | Request sorting (or a fallback when it is empty) → non-empty `QuerySort[]`; throws rather than let a paginated read run unordered |

See `sort/ARCHITECTURE.md`.

---

## `src/table-page/`

A database-backed table page, declared once. `createTablePageReader` takes the
table (`target`, `primaryKey`, `fallbackSort`, ceilings) and returns the read
functions bound to it; the other factories turn those functions into a
request handler, so an endpoint is a few lines over them. Every request-derived
size is clamped inside `selectPage`, which every entry point reaches.

| Artifact                 | Location                                       | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `assertEmptyValues`      | `table-page/assert-empty-values.util.ts`       | Private. Throws a `RangeError` for a column of `emptyValues` outside the allowed columns                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `assertFilterMappers`    | `table-page/assert-filter-mappers.util.ts`     | Private. Throws a `RangeError` for a `filterMappers` key outside the allowed columns                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `assertIgnoreAccents`    | `table-page/assert-ignore-accents.util.ts`     | Private. Throws a `RangeError` for an `ignoreAccents` column outside the allowed columns                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `assertSortOrders`       | `table-page/assert-sort-orders.util.ts`        | Private. Throws a `RangeError` for a `sortOrders` key outside the allowed columns, for the primary key, and for text that is no collation name                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `assertTimeZones`        | `table-page/assert-time-zones.util.ts`         | Private. Throws a `RangeError` naming the column for a `timeZones` key outside the allowed columns, or the column and the zone for a zone the runtime does not know or a numeric offset such as `+01:00`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `table-page.constants`   | `table-page/table-page.constants.ts`           | Private. The reader's default page size, page ceiling and grouped-row ceiling, and the capabilities a reader's `source` declares                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `table-page.types`       | `table-page/table-page.types.ts`               | `TablePage`, `TablePageRead`, `TablePageGrouping`, `TablePageParams`, `TablePageTarget` — the read and response shapes the factories share                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `createTablePageReader`  | `table-page/create-table-page-reader.util.ts`  | A schema, a table, its columns and a primary key in, bound functions out: `selectPage` (clamped window and ORDER BY, rows plus count, keyset or offset, or the grouped branch), `resolvePageRead`, `resolveGroupRead`, `resolveGroupRestriction`, `deleteRow`, the grouping-capability and truncation reads, the `pageLoader` resource-route handler, and the `source` a grid's route loader takes; every limit and the fallback order have defaults; `timeZones` names the zone a date filter's days start in, per column, and the zone a period group on a `timestamptz` column truncates, labels and opens in, and throws at creation for a key outside `allowedColumns` or an unknown zone; `inTransaction({ tx })` returns the same functions with every query on a caller's transaction; `sortOrders` sorts a column by a list of codes or a collation, and `withSortOrders()` sets it for one request |
| `parseTablePageParams`   | `table-page/parse-table-page-params.util.ts`   | `limit`/`skip`/`cursor`/`filter`/`sort` search params → `TablePageParamsResolution`: the params, or a refusal when `parseColumnFilters` refuses the `filter` payload; drops sort rules with no direction or on an ignored column, then falls back to the declared sort. Does not clamp                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `toKeysetCursor`         | `table-page/to-keyset-cursor.util.ts`          | A client cursor tuple → `QueryCursor` only when it matches the sort and ends on a non-null unique column; otherwise `undefined`, and the read falls back to offset                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `toEmptyPlacement`       | `table-page/to-empty-placement.util.ts`        | Private. Where the empty values of one column stand: its own place, else the one for the others, else nothing                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `toOrderedSort`          | `table-page/to-ordered-sort.util.ts`           | Private. A sort plus the reader's `sortOrders` and `emptyValues` → the same sort, with the `order` of each column that has one                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `createTablePageLoader`  | `table-page/create-table-page-loader.util.ts`  | `{ request }` → JSON `Response` of the resolved page; a refused group read, or an unreadable or invalid `filter` param, is an empty page carrying the refusal, never a read of the whole table                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `createTableLoaderReads` | `table-page/create-table-loader-reads.util.ts` | `fetchPage` and `resolveGroupingCapabilities` for the page a table opens on: the view's sort, filters and grouping become the first page's read                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `createGroupDetailReads` | `table-page/create-group-detail-reads.util.ts` | `fetchPage` and `resolveLockedFilters` for a page that opens one group's rows, with the group required; takes the reader's `ignoreAccents` and `timeZones` and throws at creation for an unknown zone                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `createRowDeleteAction`  | `table-page/create-row-delete-action.util.ts`  | `{ request }` → deletes the row a `{ intent: 'delete', id }` form names; 400 for any other intent or an id the caller's `parseId` refuses                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `toIntegerRowId`         | `table-page/to-integer-row-id.util.ts`         | A form value → a positive safe integer, or `undefined` — the `parseId` for an integer primary key                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `toQuerySortRules`       | `table-page/to-query-sort-rules.util.ts`       | Private. Keeps the entries that are `{ columnKey, direction }` sort rules and not on an ignored column                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `selectGroupedTablePage` | `table-page/select-grouped-table-page.util.ts` | Private. The grouped branch of `selectPage`: one `selectGroupedRows` call under the reader's `timeZones`, decoded to group rows, a refusal mapped to a serializable error                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `toRefusedTablePage`     | `table-page/to-refused-table-page.util.ts`     | The empty, final page that carries a refusal message, for a handler that parses a page request itself                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

---

## `src/rate-limit/`

Attempt limits and the client address to key them by. The counts live in this
process's memory unless the caller passes a store
([ADR-155](../../../docs/decisions/ADR-155-keep-rate-limit-counts-in-process-memory-behind-a-one-step-store.md)).
`createRateLimiter`, `combineRateLimits`, `getClientAddress` and the types are
exported; the rest is private to this folder.

| Artifact            | Location                                 | Description                                                                                                                     |
| ------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `createRateLimiter` | `rate-limit/create-rate-limiter.util.ts` | Sliding-window limiter: counts an allowed attempt in one step and answers `{ isAllowed, retryAfterSeconds, giveBack }`          |
| `combineRateLimits` | `rate-limit/combine-rate-limits.util.ts` | Asks limiters in order and stops at the first refusal, giving back what earlier ones counted; one `giveBack` for all            |
| `getClientAddress`  | `rate-limit/get-client-address.util.ts`  | The visitor's address from `X-Forwarded-For`, counted from the right by `trustedProxies`; undefined when there is none to trust |
| `rate-limit.types`  | `rate-limit/rate-limit.types.ts`         | `RateLimitStore`, its attempt and its decision, beside `RateLimiter` and the `RateLimitCheck` pairing one with a key            |
| `createMemoryStore` | `rate-limit/create-memory-store.util.ts` | The default `RateLimitStore`: decides without an `await`, keys held as digests                                                  |
| `createRecencyMap`  | `rate-limit/create-recency-map.util.ts`  | A map with a maximum size that drops the key set longest ago, in constant time                                                  |
| `LinkedList`        | `rate-limit/linked-list.util.ts`         | Values in the order they were added; add, read the oldest and remove any node in constant time                                  |
| `toClientAddress`   | `rate-limit/to-client-address.util.ts`   | One header entry → an IPv4 address or an IPv6 /64 block; undefined if it is neither                                             |
| `toIpv6Groups`      | `rate-limit/to-ipv6-groups.util.ts`      | The groups written in an IPv6 address as numbers, with an IPv4 ending as two groups                                             |
| `toHexGroups`       | `rate-limit/to-hex-groups.util.ts`       | Numbers → IPv6 groups in hexadecimal, joined by colons                                                                          |
| `toKeyDigest`       | `rate-limit/to-key-digest.util.ts`       | SHA-256 of a key, so every key costs the same memory                                                                            |
| `assertWholeNumber` | `rate-limit/assert-whole-number.util.ts` | Throws a `RangeError` naming the option that is not a whole number in range; `sessions/` and `login-events/` use it too         |
| `*_MAX_KEYS*`       | `rate-limit/rate-limit.constants.ts`     | The store's default maximum and the highest one accepted                                                                        |

---

## `src/sessions/`

Login sessions in a table the app owns
([ADR-157](../../../docs/decisions/ADR-157-keep-login-sessions-in-the-apps-table-and-let-the-database-clock-end-them.md)),
and a whole login on top of them
([ADR-190](../../../docs/decisions/ADR-190-a-login-in-one-call-stops-at-the-first-limit-that-refuses.md)).
The rows down to `startLoginSession`, and `sessions.types`, are exported per-file in the
`exports` map; the rest is private to this folder. `sessions.integration.test.ts` and
`start-login-session.integration.test.ts` run them against a real Postgres.

| Artifact                | Location                                   | Description                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createSession`         | `sessions/create-session.util.ts`          | Stores the hash of a new random token with an end set by the database clock, and the `scope` and `tenant_id` only when given → `{ token, expiresAt }`                                           |
| `findSession`           | `sessions/find-session.util.ts`            | One read by primary key → `{ userId, expiresAt, scope, tenantId }`, `null` for a column the row lacks, or undefined for any token that is not a current session; throws when the database fails |
| `endSession`            | `sessions/end-session.util.ts`             | Deletes the session of one token, if there is one                                                                                                                                               |
| `endUserSessions`       | `sessions/end-user-sessions.util.ts`       | Deletes every session of one user, or only those in one tenant                                                                                                                                  |
| `deleteExpiredSessions` | `sessions/delete-expired-sessions.util.ts` | Deletes the rows the database clock says are over                                                                                                                                               |
| `startLoginSession`     | `sessions/start-login-session.util.ts`     | Limits, looks up, checks, deletes expired rows, locks through `lockUser` and creates the session → `started`, `refused`, `busy` or `limited`                                                    |
| `checkLoginSecret`      | `sessions/check-login-secret.util.ts`      | Private. `isLoginSecretValid` for a found or missing user → `valid`, `refused`, or `busy` for a full line of checks                                                                             |
| `isSessionToken`        | `sessions/is-session-token.util.ts`        | Whether a value has the shape of a token `createSession` gives out                                                                                                                              |
| `toTokenHash`           | `sessions/to-token-hash.util.ts`           | SHA-256 of a token in lowercase hex, the primary key of the table                                                                                                                               |
| `toOptionalColumns`     | `sessions/to-optional-columns.util.ts`     | Private. The `scope` and `tenant_id` columns `createSession` writes, only those given; a `RangeError` for an empty scope or a tenant id that is not a uuid, before any query                    |
| `toSessionTarget`       | `sessions/to-session-target.util.ts`       | Checked and quoted `"schema"."table"` for the statements the builders cannot express; `tenancy/`, `audit/`, `permissions/` and `login-events/` use it too                                       |
| `SessionTable`          | `sessions/sessions.types.ts`               | The `schema`, `table` and `tx` every function takes, beside the token and user id types and the `LoginUser` a login finds                                                                       |

---

## `src/tenancy/`

SQL text for tenant isolation, which an app pastes into its own migrations; nothing here
opens a connection. The four generators, `tenancy.constants` and `tenancy.types` are
exported per-file in the `exports` map; the rest is private to this folder.
`tenancy.integration.test.ts` runs the output against a real Postgres 18.

| Artifact                       | Location                                           | Description                                                                                                                          |
| ------------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `TENANT_ID_COLUMN_SQL`         | `tenancy/tenancy.constants.ts`                     | The `tenant_id` column definition, defaulting to the transaction's tenant through `CURRENT_TENANT_SQL`, the `NULLIF`-guarded setting |
| `POSTGRES_VERSION_GUARD_SQL`   | `tenancy/tenancy.constants.ts`                     | A `DO` block that raises on a server older than Postgres 18, beside `LOGIN_ATTEMPT_LIMIT`, the temporary-password try cap            |
| `toRowSecuritySql`             | `tenancy/to-row-security-sql.util.ts`              | `ENABLE` and `FORCE ROW LEVEL SECURITY` and one policy whose `USING` and `WITH CHECK` both match the transaction's tenant            |
| `toAppRoleSql`                 | `tenancy/to-app-role-sql.util.ts`                  | The app's role without superuser or `BYPASSRLS`; revokes `EXECUTE` from `PUBLIC` first, then grants DML on the named tables only     |
| `toLoginMembershipsSql`        | `tenancy/to-login-memberships-sql.util.ts`         | `login_memberships(user_id)`, a `SECURITY DEFINER` function answering one person's active and invited memberships across tenants     |
| `toLoginTemporaryPasswordsSql` | `tenancy/to-login-temporary-passwords-sql.util.ts` | `login_temporary_passwords(user_id)`, answering one person's unused, unexpired temporary passwords under the try cap                 |
| `toLoginFunctionSql`           | `tenancy/to-login-function-sql.util.ts`            | The shared `SECURITY DEFINER` function with a fixed `search_path`, revoked from `PUBLIC` and granted to one role                     |
| `toSafeName`                   | `tenancy/to-safe-name.util.ts`                     | One checked and quoted identifier, for a role or a schema on its own; `audit/` uses it too                                           |
| `TenantTable`                  | `tenancy/tenancy.types.ts`                         | The `schema` and `table` of a tenant table, beside `LoginFunctionTarget`, the role and schema of a login function                    |

---

## `src/audit/`

A change log: SQL text an app pastes into its own migrations, and `readAuditLog` to read
the log back, by entry or by save (`readAuditSaves`), and `planAuditRevert` to undo a change. The three generators, those three, `isAuditSavesCursor` and `audit.types` are exported per-file in
the `exports` map; the rest is private to this folder. The `*.integration.test.ts` files
run against a real Postgres 18.

| Artifact                                                                                                          | Location                               | Description                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toAuditLogTableSql`                                                                                              | `audit/to-audit-log-table-sql.util.ts` | The `audit_log` table under the tenant policy, with a nullable `tenant_id`; grants the app role `SELECT` only, so only the trigger appends to it                                                    |
| `toAuditFunctionSql`                                                                                              | `audit/to-audit-function-sql.util.ts`  | `audit_row()`, the one `SECURITY DEFINER` trigger function: stamps `created_*`/`updated_*` before a write and appends the log row after it, reading the actor through the `NULLIF`-guarded settings |
| `toAuditTriggerSql`                                                                                               | `audit/to-audit-trigger-sql.util.ts`   | The two triggers for one table, passing its `key`, its ignored columns (always `updated_at` and `updated_by`) and its redacted columns                                                              |
| `toColumnList`                                                                                                    | `audit/to-column-list.util.ts`         | Private. Checks each column name and writes the list as the text-array literal a trigger argument takes, such as `'{tenant_id,id}'`                                                                 |
| `AUDIT_LOG_TABLE`                                                                                                 | `audit/audit.constants.ts`             | The log table and trigger function names, beside `ALWAYS_IGNORED_COLUMNS`                                                                                                                           |
| `readAuditLog`                                                                                                    | `audit/read-audit-log.util.ts`         | One page of the log, newest first, inside the current tenant, with filters and a cursor; the entries of a transaction stay together                                                                 |
| `readAuditSaves`                                                                                                  | `audit/read-audit-saves.util.ts`       | One page of saves, newest or oldest first: what one transaction wrote and the filters let through, named by rules the application passes as data                                                    |
| `isAuditSavesCursor`                                                                                              | `audit/is-audit-saves-cursor.util.ts`  | Whether a text from outside is a cursor of `readAuditSaves`, for a page that starts at the top otherwise                                                                                            |
| `toAuditSavesQuery`                                                                                               | `audit/to-audit-saves-query.util.ts`   | Private. The statement that reader runs: the page of saves first, then their entries                                                                                                                |
| `AUDIT_FILTERS_SQL`, `AUDIT_ENTRY_COLUMNS_SQL`, `toAuditHistorySql`, `toAuditFilterValues`, `toAuditTargetValues` | `audit/audit-query-parts.util.ts`      | Private. The conditions, columns and target step both readers' statements share, and the values that go with them                                                                                   |
| `AuditEntry`                                                                                                      | `audit/audit.types.ts`                 | An entry as the reader answers it, beside its changes, the filters and the page                                                                                                                     |
| `toAuditLogQuery`                                                                                                 | `audit/to-audit-log-query.util.ts`     | Private. The statement the reader runs; with targets it picks the entries of the named tables first, so their index is used                                                                         |
| `toAuditTargetRows`                                                                                               | `audit/to-audit-target-rows.util.ts`   | Private. The targets as the JSON rows that statement joins; refuses one with both a key and a parent                                                                                                |
| `toAuditEntry`                                                                                                    | `audit/to-audit-entry.util.ts`         | Private. A log row as an entry, with one shape for the changes of an insert, an update and a delete                                                                                                 |
| `parseLoggedJson`                                                                                                 | `audit/parse-logged-json.util.ts`      | Private. `JSON.parse` that answers a number with more digits than JavaScript keeps as text                                                                                                          |
| `toAuditCursor`, `parseAuditCursor`, `toAuditSaveCursor`, `parseAuditSaveCursor`, `isAuditSaveCursor`             | `audit/audit-cursor.util.ts`           | Private. The place after one entry or one save as opaque text, to the microsecond, and back; a `RangeError` for anything else                                                                       |
| `planAuditRevert`                                                                                                 | `audit/plan-audit-revert.util.ts`      | The steps that undo one entry or one transaction, or the reason it cannot be undone; locks the rows and writes nothing                                                                              |
| `toRevertedRows`                                                                                                  | `audit/to-reverted-rows.util.ts`       | Private. The entries folded into one item per row: its old values, and whether it existed before and after                                                                                          |
| `toRevertStep`                                                                                                    | `audit/to-revert-step.util.ts`         | Private. One such row and the row as it is now, as an update, delete or insert, or a refusal                                                                                                        |
| `readCurrentRow`                                                                                                  | `audit/read-current-row.util.ts`       | Private. A row by its logged key, locked until the transaction ends                                                                                                                                 |
| `readTableColumns`                                                                                                | `audit/read-table-columns.util.ts`     | Private. The columns each table has now, and which of them are generated                                                                                                                            |
| `readLaterEntries`                                                                                                | `audit/read-later-entries.util.ts`     | Private. What the log holds for each row after the entries being undone, by entry id                                                                                                                |

---

## `src/temporary-passwords/`

One-time passwords an owner hands to a person, in a tenant table the app owns, read at a
login through `login_temporary_passwords` from `tenancy/`. The functions and
`temporary-passwords.types` are exported per-file in the `exports` map;
`temporary-passwords.constants` is private to this folder.
`temporary-passwords.integration.test.ts` runs them against a real Postgres 18.

| Artifact                        | Location                                                       | Description                                                                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `generateTemporaryPassword`     | `temporary-passwords/generate-temporary-password.util.ts`      | Two random words and a run of random digits joined by hyphens; the word list and the digit count are options                                                                |
| `createTemporaryPassword`       | `temporary-passwords/create-temporary-password.util.ts`        | Stores the `hashSecret` hash of a new password with an end set by the database clock, 48 hours by default → `{ id, expiresAt, password }`                                   |
| `findTemporaryPassword`         | `temporary-passwords/find-temporary-password.util.ts`          | Reads one person's 3 newest live rows through the login function and runs 3 checks off the main thread, one at a time, padding with a placeholder → `{ match, candidates }` |
| `countTemporaryPasswordFailure` | `temporary-passwords/count-temporary-password-failure.util.ts` | Adds one wrong try in a single `UPDATE` that stops at the try cap → the new count, or undefined when the row is no longer live                                              |
| `consumeTemporaryPassword`      | `temporary-passwords/consume-temporary-password.util.ts`       | Sets `used_at` in a single `UPDATE` that needs the row unused, unexpired and under the try cap → whether this call used it up                                               |
| `TEMPORARY_PASSWORD_WORDS`      | `temporary-passwords/temporary-passwords.constants.ts`         | The default words, with no `i`, `l` or `o`, beside the default digit count and lifetime, `TEMPORARY_PASSWORD_LOOKUP_LIMIT` and the live-row condition both updates share    |
| `TemporaryPasswordTable`        | `temporary-passwords/temporary-passwords.types.ts`             | The `schema`, `table` and `tx` the writes take, beside the purpose, id, user id and password-shape types                                                                    |

---

## `src/login-events/`

A login log in a table the app owns, outside row-level security, with the time of each
row and the age of a delete set by the database clock. Every file but the tests is
exported per-file in the `exports` map. `login-events.integration.test.ts` runs them
against a real Postgres 18.

| Artifact               | Location                                       | Description                                                                                                                                                                                                                                     |
| ---------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recordLoginEvent`     | `login-events/record-login-event.util.ts`      | Inserts one outcome with `statement_timestamp()`, the `tenant_id` only when given, and no email for `unknown_email`; a `RangeError` for an unknown outcome, a `userId` with `unknown_email` or a tenant id that is not a uuid, before any query |
| `deleteOldLoginEvents` | `login-events/delete-old-login-events.util.ts` | Deletes the rows older than a whole number of days, 90 by default, by the database clock → how many it deleted                                                                                                                                  |
| `LOGIN_OUTCOMES`       | `login-events/login-events.constants.ts`       | Every outcome a row may hold, in the order of the documented `CHECK`, beside `LOGIN_EVENT_RETENTION_DAYS`                                                                                                                                       |
| `LoginEventTable`      | `login-events/login-events.types.ts`           | The `schema`, `table` and `tx` both functions take, beside `LoginOutcome` and `LoginEventUserId`                                                                                                                                                |

---

## `src/permissions/`

Permission keys declared in code and written to a `permissions` table the app owns
([ADR-166](../../../docs/decisions/ADR-166-support-users-tenants-a-change-log-and-permissions-without-owning-a-table.md)).
`definePermissions`, `syncPermissions`, `toRolesSchemaSql`, `seedTenantRoles`,
`loadUserPermissions`, `hasPermission`, `canGrant`, `canActOn`, `isLastOwner`, `toOwnFilters` and
`permissions.types` are exported per-file in the `exports` map; the rest is private to this
folder.
`permissions.integration.test.ts` runs the sync, `roles.integration.test.ts` the roles
schema and the seed, and `permission-checks.integration.test.ts` the checks against a real
Postgres 18, all on the tables `toRolesSchemaSql` generates.

| Artifact                    | Location                                             | Description                                                                                                                                                                                                             |
| --------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definePermissions`         | `permissions/define-permissions.util.ts`             | `{ resource: actions }` → one `{ key, resource, action }` per pair, keyed `action_resource` and typed as the union of those keys                                                                                        |
| `syncPermissions`           | `permissions/sync-permissions.util.ts`               | Writes the declared keys on the caller's transaction or its own, after checking the schema name before it borrows a connection                                                                                          |
| `writePermissions`          | `permissions/write-permissions.util.ts`              | Private. Sets the `system` actor, upserts only the keys that changed, retires the rest, and returns the sorted keys of each kind                                                                                        |
| `toRolesSchemaSql`          | `permissions/to-roles-schema-sql.util.ts`            | `permissions`, `roles`, `role_permissions` and `user_roles`, with the tenant policy on the three tenant tables, the app role's grants, the system role guard, the change-log triggers and the `roles_log` view          |
| `toRolesTablesSql`          | `permissions/to-roles-tables-sql.util.ts`            | Private. The four `CREATE TABLE` statements with their tenant-first keys, the key checks and the `(tenant_id, role_id)` index on `user_roles`                                                                           |
| `toSystemRoleGuardSql`      | `permissions/to-system-role-guard-sql.util.ts`       | Private. The `roles` trigger that refuses deleting the system role, changing its key, id or tenant, and changing any role's `is_system`                                                                                 |
| `toSystemRoleGrantGuardSql` | `permissions/to-system-role-grant-guard-sql.util.ts` | Private. The `role_permissions` trigger that refuses a row pointing at the system role                                                                                                                                  |
| `toRolesLogViewSql`         | `permissions/to-roles-log-view-sql.util.ts`          | Private. The `security_invoker` `roles_log` view over the change log of the three tenant tables, readable by the app role                                                                                               |
| `seedTenantRoles`           | `permissions/seed-tenant-roles.util.ts`              | Writes a tenant's `owner` system role and starting roles on the caller's transaction or its own, after checking the tenant, the schema and the role keys                                                                |
| `writeTenantRoles`          | `permissions/write-tenant-roles.util.ts`             | Private. One statement that inserts the roles a tenant lacks, then the keys of the starting roles it created, and returns their sorted keys                                                                             |
| `loadUserPermissions`       | `permissions/load-user-permissions.util.ts`          | One statement that reads the keys a person's roles grant in the transaction's tenant, every live key for an owner whose membership is active, and the own key each wider key covers → a sorted set carrying `isOwner`   |
| `hasPermission`             | `permissions/has-permission.util.ts`                 | Whether a set holds a key, typed so that a key outside the set's union does not compile                                                                                                                                 |
| `canGrant`                  | `permissions/can-grant.util.ts`                      | Whether a granter may pass on a set of keys: an owner always, anyone else only for keys they hold and never the system role                                                                                             |
| `canActOn`                  | `permissions/can-act-on.util.ts`                     | One statement that reads the system role and the live keys a person's roles hold in the transaction's tenant, whatever their membership status, and answers whether a granter may act on a member, by `canGrant`'s rule |
| `isLastOwner`               | `permissions/is-last-owner.util.ts`                  | Locks the tenant's active owner rows `FOR UPDATE` in `user_id` order and answers whether the person is the only one                                                                                                     |
| `toOwnFilters`              | `permissions/to-own-filters.util.ts`                 | A person's set, an action, a resource and the resource's own rule → no filter for the wider key, the rule's filters for the own key, or `{ allowed: false }`                                                            |
| `toRolesTargets`            | `permissions/to-roles-targets.util.ts`               | Private. The checked and quoted names of the four roles tables in a schema, for the SQL that reads or creates them                                                                                                      |
| `toUserId`                  | `permissions/to-user-id.util.ts`                     | Private. A `RangeError` unless a user id is a uuid, and the id in lower case                                                                                                                                            |
| `assertStartingRoles`       | `permissions/assert-starting-roles.util.ts`          | Private. A `RangeError` for a role key that is not snake_case, is `owner`, or is listed twice                                                                                                                           |
| `assertPermissionName`      | `permissions/assert-permission-name.util.ts`         | Private. A `RangeError` unless a resource, an action or a role key is snake_case                                                                                                                                        |
| `PERMISSIONS_TABLE`         | `permissions/permissions.constants.ts`               | Private. The fixed table and view names and the three tenant tables, beside the snake_case pattern, the actor the sync writes as, the `owner` role and the `_own` action suffix                                         |
| `PermissionOf`              | `permissions/permissions.types.ts`                   | The key union of a declaration, beside `Permission`, `PermissionDeclaration`, `PermissionKeyOf`, `PermissionSet`, `OwnRule`, `OwnFilters`, `StartingRole` and `RoleLabel`                                               |

---

## `src/backup/`

Backups of a database and its folders, and their restore. Every effect goes
through `BackupDependencies`, so all of it but the `*.service.ts` files runs
against `testing/fakeBackupDependencies.service.ts`. The first four utils,
`createNodeBackupDependencies`, `backup.types` and the three errors are exported
per-file; the rest is private to this folder. `backup.integration.test.ts` runs
them against a real Postgres with the real `pg_dump` and `psql`.

| Artifact                       | Location                                         | Description                                                                                                                                                          |
| ------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createBackup`                 | `backup/createBackup.service.ts`                 | Dumps into `<name>.partial`, refuses a dump without the completion line, copies the folders, renames, then prunes everything but the new backup and `protectedNames` |
| `restoreBackup`                | `backup/restoreBackup.service.ts`                | Checks the name and the dump, asks `confirm` unless `isConfirmed`, saves the current state, then restores the folders and the database                               |
| `listBackups`                  | `backup/listBackups.service.ts`                  | The finished backup names in the directory, oldest first                                                                                                             |
| `pruneBackups`                 | `backup/pruneBackups.service.ts`                 | Removes and answers the backups `selectExpiredBackups` picks                                                                                                         |
| `createNodeBackupDependencies` | `backup/createNodeBackupDependencies.service.ts` | `process.env`, the clock, `createNodeFileSystem` and `createNodeProcessRunner` as one `BackupDependencies`                                                           |
| `createNodeFileSystem`         | `backup/createNodeFileSystem.service.ts`         | `BackupFileSystem` over `node:fs/promises`, whose functions it takes so a failure can be planted                                                                     |
| `createNodeProcessRunner`      | `backup/createNodeProcessRunner.service.ts`      | `RunProcess` over `spawn` with no shell, standard input and output from files, failing with `ProcessFailedError`                                                     |
| `createTerminalConfirm`        | `backup/createTerminalConfirm.service.ts`        | The `confirm` the command uses: one question on a terminal                                                                                                           |
| `runBackupCli`                 | `backup/runBackupCli.service.ts`                 | The command: parses the arguments, reads the JSON configuration, runs one command and answers its exit code                                                          |
| `runBackupCommand`             | `backup/runBackupCommand.service.ts`             | Runs `create`, `list`, `prune` or `restore` and answers the lines to print with the exit code                                                                        |
| `backup.bin`                   | `backup/backup.bin.ts`                           | The `lcabrera-backup` bin, wiring `runBackupCli` to the process                                                                                                      |
| `backupConfigSchema`           | `backup/backupConfig.schema.ts`                  | The shape of the command's JSON configuration                                                                                                                        |
| `toBackupOptions`              | `backup/to-backup-options.util.ts`               | A parsed configuration → `BackupOptions`, its paths resolved against the file's folder and its hooks made runs                                                       |
| `toHook`                       | `backup/to-hook.util.ts`                         | An argument list → a hook that runs it with `BACKUP_NAME` and `BACKUP_SAVED_AS`                                                                                      |
| `resolveRunnerPaths`           | `backup/resolve-runner-paths.util.ts`            | A runner with `binDirectory` or `composeFile` resolved against a folder                                                                                              |
| `parseBackupArgs`              | `backup/parse-backup-args.util.ts`               | The command line → help, or a command with its name, configuration path and `--yes`                                                                                  |
| `isBackupCommand`              | `backup/is-backup-command.util.ts`               | Whether a word is one of the four commands                                                                                                                           |
| `toBackupListing`              | `backup/to-backup-listing.util.ts`               | Backup names → the lines `list` prints                                                                                                                               |
| `toCliErrorMessage`            | `backup/to-cli-error-message.util.ts`            | An error → the line the command prints, naming the configuration file when it is the cause                                                                           |
| `assertBackupOptions`          | `backup/assert-backup-options.util.ts`           | Refuses any option that would reach a command line or a path unchecked                                                                                               |
| `assertAbsolutePath`           | `backup/assert-absolute-path.util.ts`            | Refuses a relative path or one holding a NUL                                                                                                                         |
| `assertDumpFlags`              | `backup/assert-dump-flags.util.ts`               | Refuses a dump flag that is not long, holds a line break, or names the output, format or connection, abbreviated or not                                              |
| `assertFolders`                | `backup/assert-folders.util.ts`                  | Refuses a folder name that is not a safe path segment, a relative path or a repeated name                                                                            |
| `assertPattern`                | `backup/assert-pattern.util.ts`                  | Refuses a value a pattern does not match, naming the option and the rule                                                                                             |
| `assertRetention`              | `backup/assert-retention.util.ts`                | Refuses a count that is not a whole number from 1 or an age that is not positive                                                                                     |
| `assertRunner`                 | `backup/assert-runner.util.ts`                   | Refuses a Compose service name that is not one, or a relative program folder or Compose file                                                                         |
| `assertDumpComplete`           | `backup/assertDumpComplete.service.ts`           | Throws `IncompleteDumpError` unless the end of the dump holds pg_dump's completion line                                                                              |
| `copyBackupFolders`            | `backup/copyBackupFolders.service.ts`            | Copies each folder into a draft backup, or makes an empty one for a missing folder                                                                                   |
| `restoreBackupFolders`         | `backup/restoreBackupFolders.service.ts`         | Replaces each folder a backup holds with its copy                                                                                                                    |
| `selectExpiredBackups`         | `backup/select-expired-backups.util.ts`          | The names a count or an age no longer keeps, oldest first, never a protected one                                                                                     |
| `toDatedBackups`               | `backup/to-dated-backups.util.ts`                | Names → the backup ones with their times, oldest first                                                                                                               |
| `toBackupName`                 | `backup/to-backup-name.util.ts`                  | A date → its UTC name, which sorts as time does                                                                                                                      |
| `toBackupTime`                 | `backup/to-backup-time.util.ts`                  | A backup name → its time, or undefined for any other name                                                                                                            |
| `toPostgresCommand`            | `backup/to-postgres-command.util.ts`             | A program and its arguments → the local or `docker compose exec` argument list, variables passed by name                                                             |
| `toPostgresEnv`                | `backup/to-postgres-env.util.ts`                 | The named connection variables → `PGDATABASE` and the rest; throws for one that is unset                                                                             |
| `toRestoreArgs`                | `backup/to-restore-args.util.ts`                 | The `psql` arguments of a restore: one transaction, stop on error, the schemas emptied, the dump on standard input                                                   |
| `toSchemaResetArgs`            | `backup/to-schema-reset-args.util.ts`            | The commands that empty one schema, `public` made again as a new database has it                                                                                     |
| `isMissingFileError`           | `backup/is-missing-file-error.util.ts`           | Whether an error is `ENOENT`                                                                                                                                         |
| `IncompleteDumpError`          | `backup/incomplete-dump.error.ts`                | A dump that does not end with the completion line, with its `path`                                                                                                   |
| `BackupNotFoundError`          | `backup/backup-not-found.error.ts`               | A restore of a name that is not a finished backup, with the `available` ones                                                                                         |
| `ProcessFailedError`           | `backup/process-failed.error.ts`                 | A command that exited with an error, with its `command` and `exitCode`                                                                                               |
| `backup.types`                 | `backup/backup.types.ts`                         | `BackupOptions`, `BackupDependencies` and the shapes a fake file system or runner implements                                                                         |
| `backup.constants`             | `backup/backup.constants.ts`                     | The name pattern, the dump file and trailer, the defaults and the command's usage                                                                                    |

---

## `src/email/`

One message through the Resend HTTP API, and the HTML around a plain text. The first
five rows are exported per-file in the `exports` map; the rest is private to this
folder. Why it answers what it answers is
[ADR-206](../../../docs/decisions/ADR-206-send-email-over-the-provider-http-api-and-answer-every-failure.md).

| Artifact             | Location                             | Description                                                                                                                                             |
| -------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sendEmail`          | `email/sendEmail.service.ts`         | Checks the message, then the setup, posts it once and answers an `EmailResult`; an accepted message whose answer cannot be read is `sent` without an id |
| `readEmailConfig`    | `email/read-email-config.util.ts`    | `RESEND_API_KEY` and `EMAIL_FROM` of an environment, trimmed → an `EmailSetup`; never throws and never repeats a value                                  |
| `toEmailHtml`        | `email/to-email-html.util.ts`        | Plain text → an HTML page with inline styles, everything escaped, line breaks kept and only addresses of `origin` linked                                |
| `escapeHtml`         | `email/escape-html.util.ts`          | Escapes `&`, `<`, `>`, `"` and `'` for HTML text and quoted attributes                                                                                  |
| `email.types`        | `email/email.types.ts`               | `EmailSetup`, `EmailResult`, `EmailFailureReason`, `EmailTheme` and `SendEmailArgs`                                                                     |
| `postEmail`          | `email/postEmail.service.ts`         | Private. One `POST` to the provider under one timer that also covers the body, following no redirect → the answer, `timed-out` or `unreachable`         |
| `readAnswer`         | `email/readAnswer.service.ts`        | Private. The JSON of a response, or `undefined` when it cannot be read before the time is up                                                            |
| `toAnswerFailure`    | `email/to-answer-failure.util.ts`    | Private. An answer that is not a 2xx → an `EmailFailure`, by the provider's error name and then by the status                                           |
| `toValidationReason` | `email/to-validation-reason.util.ts` | Private. Tells a wrong key and a refused sender from a bad message, which the provider all names `validation_error`                                     |
| `toEmailFailure`     | `email/to-email-failure.util.ts`     | Private. A reason and an optional detail → the `EmailFailure` with its status and text                                                                  |
| `toEmailSetup`       | `email/to-email-setup.util.ts`       | Private. A key and a sender → an `EmailSetup`; `sendEmail` runs it again on a config built by hand                                                      |
| `findMessageProblem` | `email/find-message-problem.util.ts` | Private. The reason an idempotency key, recipient, reply address or subject cannot be sent, or `undefined`                                              |
| `isMailbox`          | `email/is-mailbox.util.ts`           | Private. Whether a text is one `address` or `Name <address>` without a line break, with a name that cannot be read as another address                   |
| `readAnswerText`     | `email/read-answer-text.util.ts`     | Private. A non-empty text field of an unknown body, or `undefined`                                                                                      |
| `toLinkedHtml`       | `email/to-linked-html.util.ts`       | Private. One line of text → escaped HTML with its own addresses linked                                                                                  |
| `toOwnAddress`       | `email/to-own-address.util.ts`       | Private. The normalised address when its parsed origin is the given one and it names no user, or `undefined`                                            |
| `trimAddress`        | `email/trim-address.util.ts`         | Private. An address without the punctuation that closes a sentence                                                                                      |
| `toStyleValue`       | `email/to-style-value.util.ts`       | Private. A style value escaped for the attribute; a `RangeError` for one that could end its declaration                                                 |
| `FAILURE_TEXTS`      | `email/email.constants.ts`           | Private. The status and text of each reason, beside the maps from error names and statuses to reasons, the default theme and the timeouts               |

---

## `src/tickets/`

Reusable, DB-free **stateless capability** primitives. A ticket
authorizes a bearer for exactly one `subject` until it expires, and is
verified by re-deriving its HMAC rather than by a lookup — the shape to reach
for on a channel that must authorize on connect with no database in the path,
a WebSocket upgrade being the case it was built for. Both are exported per-file
in the `exports` map.

| Artifact              | Location                                 | Description                                                                                       |
| --------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `signAccessTicket`    | `tickets/sign-access-ticket.util.ts`     | Mints `<expiresAt>.<hmac>` over `[subject, expiresAt]`; caller supplies the expiry, so it is pure |
| `isAccessTicketValid` | `tickets/is-access-ticket-valid.util.ts` | Re-derives the HMAC for the subject actually requested; boolean, never throws, `timingSafeEqual`  |

Not to be confused with `tokens/` below: a **token** is a long-lived, revocable
credential whose hash is stored and looked up; a **ticket** is short-lived,
stores nothing, and is scoped to one subject. Use a token to identify _who_;
use a ticket to grant _one thing, briefly_.

---

## `src/tokens/`

Reusable, DB-free bearer-token primitives. Only the halves that carry
no product decision live here: minting and parsing. The persistence they pair
with — issue, verify, list, revoke against a table of token hashes — is the
consumer's, and stays there, which is why nothing in this directory touches a
database or names a schema. Both are exported per-file in the `exports` map.
Hashing a token's secret half is **not** here — it is
`crypto/hash-secret.util.ts` above.

| Artifact           | Location                            | Description                                                                                          |
| ------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `generateApiToken` | `tokens/generate-api-token.util.ts` | Mints `{ tokenId, secret, plaintext }` — plaintext is `<prefix><tokenId>.<secret>`, prefix optional  |
| `parseApiToken`    | `tokens/parse-api-token.util.ts`    | Splits a plaintext (given the same `prefix`) back into `{ tokenId, secret }`; undefined if malformed |

These are fully generic — no product-specific value is baked in; the caller
supplies any token `prefix` it wants (`acme_`), or none at all.

---

## `src/test-helpers/`

Checks an app's own tests call, published as a test-only entry. The two `assert…` helpers
are exported per-file in the `exports` map; the rest is private to this folder.
`assert-tenant-isolation.integration.test.ts` points the isolation helper at a real
Postgres 18, both as migrated and broken one way at a time.

| Artifact                | Location                                       | Description                                                                                                                                                                          |
| ----------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `assertTenantIsolation` | `test-helpers/assert-tenant-isolation.util.ts` | Creates and seeds a second tenant, then probes it from the first and with no tenant on the same connection, in two rolled-back transactions → one `Error` listing every failure      |
| `assertRoutesRefused`   | `test-helpers/assert-routes-refused.util.ts`   | Sends each path as a `GET` through a request handler with the given headers and expects `403` from every path not named open, and anything else from an open one                     |
| `toSecondTenantProbes`  | `test-helpers/to-second-tenant-probes.util.ts` | Private. Per table: the `FORCE` catalog check, the seed check, and a read, update, delete and insert from the first tenant; then both login functions with the first tenant's person |
| `toNoTenantProbes`      | `test-helpers/to-no-tenant-probes.util.ts`     | Private. Per table, a read and an insert of defaults as the app role, leaving the tenant setting as the connection has it                                                            |
| `probeStatement`        | `test-helpers/probe-statement.util.ts`         | Private. Runs one probe as its role and tenant inside a savepoint it always rolls back to and releases → the row count, or the code of the statement the database refused            |
| `runProbes`             | `test-helpers/run-probes.util.ts`              | Private. Runs probes one after another on a transaction and states each one that does not hold, through `isProbeHeld` and `toProbeFailure`                                           |
| `isProbeHeld`           | `test-helpers/is-probe-held.util.ts`           | Private. Whether an outcome meets its expectation: no row reached or refused with `42501`, refused with `42501`, or at least one row                                                 |
| `toProbeFailure`        | `test-helpers/to-probe-failure.util.ts`        | Private. The failure line of a probe, naming the error code when the statement failed                                                                                                |
| `runRolledBack`         | `test-helpers/run-rolled-back.util.ts`         | Private. `BEGIN` on a connection the caller owns, the run, then `ROLLBACK` whether the run succeeded or not                                                                          |
| `createSecondTenant`    | `test-helpers/create-second-tenant.util.ts`    | Private. Inserts a tenant row with a `uuidv7()` id and a key made from it → the id                                                                                                   |
| `seedSecondTenant`      | `test-helpers/seed-second-tenant.util.ts`      | Private. Sets the app role and the second tenant on the transaction, then runs the caller's seed on it                                                                               |
| `assertRouteList`       | `test-helpers/assert-route-list.util.ts`       | Private. A `RangeError` for an empty list of paths, or for an open path the list does not hold                                                                                       |
| `toRouteFailures`       | `test-helpers/to-route-failures.util.ts`       | Private. The failure line of each path whose status does not match whether it is open                                                                                                |
| `assertNoFailures`      | `test-helpers/assert-no-failures.util.ts`      | Private. Throws one `Error` with a title and a line per failure, when there is any                                                                                                   |
| `Probe`                 | `test-helpers/test-helpers.types.ts`           | Private. A statement to run, its role and tenant, what it must reach and the text of its failure, beside `ProbeOutcome`, `ProbeResult`, `TenantSeed` and `RouteAnswer`               |
| `SESSION_ROLE`          | `test-helpers/test-helpers.constants.ts`       | Private. The `role` setting that returns a transaction to the connection's own role, beside `SQLSTATE_INSUFFICIENT_PRIVILEGE`                                                        |

---

## `src/testing/`

Test support shared by this package's own suites. Left out of the build by the
`pack` entries in `vite.config.ts`, out of the tarball by `files`, and never in
`exports`.

| Artifact                       | Location                                    | Description                                                                                                                                                                                                                 |
| ------------------------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `withTransaction`, `fakeTx`    | `testing/fakeTransaction.service.ts`        | A `vi.fn` stand-in for `db/with-transaction.util.ts` that runs the callback on one fake client, for a suite testing what a wrapper does inside the transaction                                                              |
| `useScratchDatabase`           | `testing/scratchDatabase.service.ts`        | A database and roles of a suite's own on the server `SERVER_TEST_DATABASE_URL` names, migrated before and dropped after; beside `runAsRole` and `toDatabaseGate`, which skips locally and fails under CI without a database |
| `createAuditShop`              | `testing/auditShop.service.ts`              | Two audited tables, their roles and a writer, for the suites that read the change log back; `prefix` keeps the role names of two suites apart                                                                               |
| `answerWithNoRows`             | `testing/poolQuery.service.ts`              | Points a suite's mocked `getPool` at its own `query` mock, reset to answer no rows                                                                                                                                          |
| `toRolesMigrationSql`          | `testing/rolesMigration.service.ts`         | The migration the permission and role suites share: tenants, members under the tenant policy, the app role, the change log and the generated roles schema                                                                   |
| `createFakeBackupDependencies` | `testing/fakeBackupDependencies.service.ts` | Backup dependencies in memory: a file system that records each change, a runner that records each call and answers through `onRun`, and a fixed clock                                                                       |
| `createOneAttemptLimits`       | `testing/oneAttemptLimits.service.ts`       | Limits that allow one attempt per window on a still clock, beside `readFreeLimits`, which reads whether each is free and gives the probe back                                                                               |

---

## Keeping This Inventory Current

When you add, rename, or remove an artifact:

- Add / update the row in the relevant table above. The description is **one sentence**.
- If enhancing an existing artifact (making it more generic), update that row — do **not** add a new row
