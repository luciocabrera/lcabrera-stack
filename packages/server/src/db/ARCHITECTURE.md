# `src/db/` Architecture

Postgres access for the platform: connection ownership, env validation, query
construction, and query execution.

## The pure/impure boundary

This folder is split deliberately, and the split is the thing to preserve:

| Layer                  | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Touches the DB?                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Query **construction** | `query-builder/` and `group-query-builder/` (each has its own `ARCHITECTURE.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                         | **No** — pure functions returning `{ text, values }` |
| Query **execution**    | `get-pool.util.ts`, `run-query.util.ts`, `set-statement-timeout.util.ts`, `select-rows.util.ts`, `select-grouped-rows.util.ts`, `select-column-axis-values.util.ts`, `select-distinct-rows.util.ts`, `select-filter-options.util.ts`, `insert-row.util.ts`, `update-rows.util.ts`, `delete-rows.util.ts`, `get-max-value.util.ts`, `get-rows-count.util.ts`, `get-column-grouping-capabilities.util.ts`, `get-foreign-key-relations.util.ts`, `resolve-read-relations.util.ts`, `get-read-grouping-capabilities.util.ts` | **Yes**                                              |
| **Transactions**       | `with-transaction.util.ts`, `run-in-transaction.util.ts`, `rollback-transaction.util.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                 | **Yes**                                              |
| Configuration          | `env.schema.ts`, `db.types.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Reads env only                                       |

`query-builder/` and `group-query-builder/` are pure so that every SQL string in
the repo is testable without a database — that is why its suite runs in the DB-free coverage job
(ADR-032). Keep it that way: **never import `getPool` from inside either
builder folder.**

`selectRows` is the sanctioned join between the two halves. Before it existed,
every caller imported `buildSelectQuery` _and_ `getPool` and re-wired the same
four lines by hand — which fallow flagged as a clone group across the
`reporting` readers, and which this folder's own docs had enshrined as the
usage example. `selectDistinctRows` is its `SELECT DISTINCT` sibling — a
one-line wrapper so the two never drift. `selectFilterOptions` composes _that_
into the one specialization worth naming: the filter-dropdown read (one column's
distinct, non-empty, ordered values as a `{ values, hasMore }` page). Keep that
split — the generic builders/executors take a list of columns and stay unaware of
dropdowns; the dropdown shaping lives only in `selectFilterOptions`.

`selectFilterOptions` takes `schema`/`table` as data and cannot judge them, so a
caller that reads all three identifiers off a request authorizes the source
first, through `filters/resolve-filter-options-source.util.ts` — pure, and
upstream of every builder assertion.

## One connection seam, one translation point

No executor calls `getPool().query` any more; they all go through
`run-query.util.ts`, which does exactly two things neither of them may forget:

1. **Picks the connection** — the caller's `tx` when there is one, the pool
   singleton otherwise ([ADR-051](../../../../docs/decisions/ADR-051-with-transaction-and-tx-executor-option.md)).
2. **Translates the rejection** through `mapDbError`, so a raw `pg` message never
   escapes this package ([ADR-050](../../../../docs/decisions/ADR-050-server-error-translation-and-result-contract.md)).

Six executors each owning their own copy of both is six chances to omit one, and
the reads had already omitted the second.

`run-in-transaction.util.ts` issues its `BEGIN` and `COMMIT` through the same
helper. They were the last statements in the package reaching the driver
untranslated — tolerable while only explicit multi-step writes opened a
transaction, less so now that every grouped **read** does. What `run` itself
throws is rethrown untouched: it has already been translated by whichever
executor raised it, and re-mapping would bury a `GroupingRefusedError` — not a
driver failure at all — under a generic `PersistenceError`. `ROLLBACK` stays
bare, because `rollback-transaction.util.ts` discards its own failure by design
and translating something you throw away buys nothing.

The trap to know: an executor called **without** `tx` inside a `withTransaction`
block runs on a different connection, outside that transaction, and commits on its
own. Nothing detects it — thread `tx` through every step that must be atomic.

One client runs one query at a time. pg queues a query sent to a busy client and
warns that its next major version refuses it, so reads that share one client run
one after another. A grouped read always holds one client, so
`get-read-grouping-capabilities.util.ts` always asks for its joined sources in
turn. A table-page reader bound with `inTransaction` reads its rows and then its
count, where the unbound reader reads both side by side on the pool ([ADR-175](../../../../docs/decisions/ADR-175-bind-the-table-page-reader-to-a-caller-s-transaction.md)).

`selectGroupedRows` is where that trap costs the most, and where it is closed on
purpose. It always runs in a transaction — not for atomicity, a read needs none,
but because a per-query `statement_timeout` can only be set for _this_ query by
being set transaction-locally (ADR-066). It threads its client through **every**
round trip — the relation map a join needs, the capabilities, the axis values and
the grouped query — so none can fall back to the pool: an executor that did would run
outside the transaction, unbounded, and succeed, which is a failure with no
symptom at all. `set-statement-timeout.util.ts` takes `tx` as **required** for the
same reason — the one place in this folder where the seam is not optional.

## Files

| File                                       | Role                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `env.schema.ts`                            | Zod schema for the `DB_*` credentials and the optional, defaulted tuning keys, plus `readEnvConfig`, `readGroupStatementTimeoutMs`, and `readPivotMaxDistinct` (ceilings read without requiring a credential), and `readTenantKey` over a schema of its own                                                      |
| `db.types.ts`                              | `ExecutorOptions` (the optional `tx`) + `TransactionClient` — kept out of `query-builder/`, which must not know about connections                                                                                                                                                                                |
| `get-pool.util.ts`                         | Lazily-initialized `pg.Pool` singleton (one per Node process) + `closePool` for teardown                                                                                                                                                                                                                         |
| `run-query.util.ts`                        | Private. The one place a built query meets a connection: resolves `tx`-or-pool and translates the rejection                                                                                                                                                                                                      |
| `set-statement-timeout.util.ts`            | Private. `set_config('statement_timeout', $1, true)` — transaction-scoped, parameterised, and **`tx` is required** rather than optional (ADR-066)                                                                                                                                                                |
| `with-transaction.util.ts`                 | **Public entry point.** Borrows a pooled connection, runs a callback in BEGIN/COMMIT/ROLLBACK, always releases                                                                                                                                                                                                   |
| `run-in-transaction.util.ts`               | **Public entry point.** The same, over a connection the caller owns; opens and closes nothing                                                                                                                                                                                                                    |
| `with-tenant.util.ts`                      | **Public entry point.** `withTransaction` with the tenant set transaction-locally first; validates before it borrows a connection                                                                                                                                                                                |
| `with-actor.util.ts`                       | **Public entry point.** The same with the actor set too, through `setActor`                                                                                                                                                                                                                                      |
| `set-actor.util.ts`                        | **Public entry point.** Tenant then actor on a caller-held `tx`; refuses a second tenant in one transaction                                                                                                                                                                                                      |
| `set-tenant.util.ts`                       | Private. `set_config('app.tenant_id', $1, true)` guarded in the same statement against another tenant already set                                                                                                                                                                                                |
| `to-tenant-id.util.ts`                     | Private. Validates a tenant id as a uuid and lowercases it                                                                                                                                                                                                                                                       |
| `assert-actor.util.ts`                     | Private. Validates an actor's kind, and a `user` id as a uuid                                                                                                                                                                                                                                                    |
| `resolve-tenant.util.ts`                   | **Public entry point.** `TENANT_KEY` → the id of the matching row of the caller's tenants table, read once at startup                                                                                                                                                                                            |
| `rollback-transaction.util.ts`             | Private. ROLLBACK that swallows its own failure so it cannot mask the error being unwound                                                                                                                                                                                                                        |
| `select-rows.util.ts`                      | **Public entry point.** Builds a `SelectQueryDescriptor` and executes it on the pool, returning its rows                                                                                                                                                                                                         |
| `select-distinct-rows.util.ts`             | **Public entry point.** `selectRows` + `distinct: true` — deduplicated rows over the same descriptor                                                                                                                                                                                                             |
| `select-grouped-rows.util.ts`              | **Public entry point.** Checks depth, opens a transaction, scopes a statement timeout to it, resolves capabilities, builds and runs — returning the rows beside the aliases they must be decoded by. A `columnAxis` discovers distinct values in the same transaction and emits one `FILTER` aggregate per value |
| `select-column-axis-values.util.ts`        | Private. Capped `SELECT DISTINCT` of the axis column; refuses past the caller ceiling by name. SQL NULL becomes `undefined`                                                                                                                                                                                      |
| `select-filter-options.util.ts`            | **Public entry point.** Filter-dropdown specialization over `selectDistinctRows`: one column's distinct, non-empty, ordered values → `{ values, hasMore }`                                                                                                                                                       |
| `insert-row.util.ts`                       | **Public entry point.** Builds + runs an `InsertQueryDescriptor`; defaults `RETURNING *`, returns rows                                                                                                                                                                                                           |
| `update-rows.util.ts`                      | **Public entry point.** Builds + runs an `UpdateQueryDescriptor`; defaults `RETURNING *`, returns rows                                                                                                                                                                                                           |
| `delete-rows.util.ts`                      | **Public entry point.** Builds + runs a `DeleteQueryDescriptor`; defaults `RETURNING *`, returns rows                                                                                                                                                                                                            |
| `get-max-value.util.ts`                    | **Public entry point.** Runs `buildMaxValueQuery` and returns the numeric `MAX(col)` (0 if empty)                                                                                                                                                                                                                |
| `get-column-grouping-capabilities.util.ts` | **Public entry point.** One catalogue round trip resolving, per column, whether it may be a group key (and why not) and which aggregates are legal                                                                                                                                                               |
| `get-foreign-key-relations.util.ts`        | **Public entry point.** One catalogue round trip returning every foreign key declared on a read's base target and on the tables those keys reach, as deep as its join chain (ADR-143)                                                                                                                            |
| `resolve-read-relations.util.ts`           | Private. The relation map a read is built against: the caller's, none without `joins`, or `getForeignKeyRelations`                                                                                                                                                                                               |
| `get-read-grouping-capabilities.util.ts`   | Private. Capabilities per source a grouped read names; a joined column's entry is keyed `<alias>.<column>`                                                                                                                                                                                                       |
| `read-in-order.util.ts`                    | Private. Async reads one after another, results in order, for reads that share one client                                                                                                                                                                                                                        |
| `get-rows-count.util.ts`                   | **Public entry point.** Runs a `count: true` read and returns the row count; requires an explicit `column` (never `count(*)`) so a page and its total share filters                                                                                                                                              |
| `query-builder/`                           | Pure read (rows, count, distinct, grouped) and insert/update/delete/max construction — see `query-builder/ARCHITECTURE.md`                                                                                                                                                                                       |
| `group-query-builder/`                     | Pure grouped-read construction and the ADR-058 legality gates — see `group-query-builder/ARCHITECTURE.md`                                                                                                                                                                                                        |

## Choosing an entry point

- **Reading a flat list/rollup?** Use `selectRows` — it is the whole path.
- **Reading a _grouped_ result?** Use `selectGroupedRows`. Do not call
  `buildReadQuery` with `grouping` yourself: it is pure and needs the catalogue's capability
  answer, a caller assembling that map by hand is a caller who can defeat
  ADR-058's gates, and running it outside a transaction gives up the statement
  timeout entirely. It returns `aggregates`/`keys`/`maskAlias` beside the rows
  because a grouped row cannot be decoded without them — an aggregate's alias is
  derived, and the mask's bit positions are relative to the key order — plus the
  `estimate` and any `warning` the guard rails produced (ADR-066). It refuses a
  grouping that is too deep, illegal or too large with `GroupingRefusedError`, and
  a query the timeout cut off surfaces as `QueryCanceledError`; map both to plain
  data at the loader edge with `errors/to-serializable-db-error.util.ts`.
- **Counting rows for that same read** (pagination totals)? Use `getRowsCount`
  with the data query's `filters`/`allowedColumns` and an explicit primary-key
  `column`, so the page and its total can never drift.
- **Reading _distinct_ rows** over a list of columns? Use `selectDistinctRows`
  (or `selectRows`/`buildReadQuery` with `distinct: true`) — same descriptor,
  deduplicated.
- **Populating a filter dropdown** (one column's distinct values)? Use
  `selectFilterOptions` — pass the column's `columnType` so only `text` columns
  also drop the empty string. It composes `selectDistinctRows`; do not
  re-specialize the generic builder for this.
- **Writing a single-row-shaped mutation?** Use `insertRow`/`updateRows`/
  `deleteRows` — each pairs its builder with `runQuery` and defaults to
  `RETURNING *`, so the affected row(s) come back. `getMaxValue` is the
  companion "next id" read for tables without a sequence.
- **Several writes that must all land or none?** Wrap them in `withTransaction`
  and pass its `tx` to each executor. `runInTransaction` is the variant for a
  connection you opened yourself. A transaction narrows a read-then-write race
  but does not close one — ADR-051 has the locking/retry decision.
- **Need the SQL without running it** (a count paired to a data query)? Build
  a read with `buildReadQuery`, the
  query entry point, or a write with `buildInsertQuery`/`buildUpdateQuery`/
  `buildDeleteQuery`/`buildMaxValueQuery`, and run it yourself via `getPool` —
  and wrap the call in `mapDbError`, or you reintroduce the raw-message leak the
  executors close.
- **Anything the builders do not cover** (a join that is not many-to-one along
  a declared foreign key, a filter on a `rollup`, `cube` or pivoted grouped
  result, subqueries and `EXISTS` checks, DB-function calls, multi-row inserts, upserts,
  single-scalar aggregates) stays hand-written SQL through `getPool` — forcing
  every query through the builder is the hand-rolled-SQL anti-pattern inverted.

## Row types are a contract, not a guarantee

`selectRows<TRow>` does not validate the row against the view — pg cannot.
Two consequences worth remembering:

- `numeric` columns arrive as **strings**. Type them `string` and coerce once at
  the caller, rather than in each reader that touches the column.
- A `TRow` that disagrees with the view fails at runtime, not compile time.
