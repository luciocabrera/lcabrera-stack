---
governs:
  - server
---

# ADR-175 — Bind the table-page reader to a caller's transaction

**Status:** Accepted

**Date:** 2026-12-24

**Issue:** [#1935](https://github.com/luciocabrera/lcabrera-stack/issues/1935)

## Context

`createTablePageReader` binds one table once and returns its reads and
handlers: the row read and its count, the grouping capability and truncation
reads, the grouped page, the read resolution behind them, the delete, a
`pageLoader` resource-route handler and a grid `source`. Before this decision
every one of them ran on the pool singleton.

A table under forced row-level security returns rows only to a transaction that
has set its tenant, which `withTenant` does. A query on the pool has no tenant,
so a non-owner role sees no rows at all, and the reader could not serve such a
table.

The reader is created once per table, at module scope, while the tenant is
known only per request. So the transaction cannot be fixed when the reader is
created. It has to reach the reader per request.

Every executor in `@lcabrera/server` takes an optional `tx` in its argument
object ([ADR-051](./ADR-051-with-transaction-and-tx-executor-option.md)). Two
facts stop the reader from copying that shape on every function. Three of its
functions take a positional value: `resolvePageRead(params)`,
`selectGroupKeyTruncations(periods)` and `deleteRow(id)`. The package's lint
rules refuse a function with a second parameter, and changing the first would
break every existing caller, including the typed `deleteRow(id)` that
`createRowDeleteAction` takes.

## Options considered

1. **An optional `tx` on each call.** The executors' shape. It fits the
   functions that take an object, and it does not fit the three positional ones
   without a second parameter or a breaking change to the first. A mix of the
   two, `tx` in the object where there is one and some other channel for the
   rest, leaves two ways to do one thing. Rejected.
2. **A `run(fn)` hook passed to `createTablePageReader`.** The reader would call
   the hook around its queries, and the hook would open the transaction. The
   reader is built before any request exists, so the hook would have to find
   the tenant somewhere other than its arguments, such as async-local storage,
   which the package does not have. `selectPage` and
   `selectGroupingCapabilities` take no request to hand it either. Rejected.
3. **`reader.inTransaction({ tx })`, returning the reader's functions bound to
   that `tx`.** Every function keeps the signature it has, so every existing
   caller and every composer built over them (`createTablePageLoader`,
   `createTableLoaderReads`, `createRowDeleteAction`, `createGroupDetailReads`)
   works on the bound functions unchanged. Chosen.

## Decision

`createTablePageReader` returns what it returned before, plus
`inTransaction({ tx })`. That call returns the same functions, built from the
same declaration, with every query they issue sent to `tx`: `selectPage` (rows,
count and the grouped page), `resolvePageRead`, `resolveGroupRead`,
`resolveGroupRestriction`, `selectGroupingCapabilities`,
`selectGroupKeyTruncations`, `deleteRow`, `pageLoader` and `source`. The
argument is `Required<ExecutorOptions>`, the executors' `tx`, made required. The
bound object has no `inTransaction` of its own, so it cannot be rebound to a
second transaction.

The functions the reader returns directly still run on the pool.

**Reads that share one client run one after another.** One client runs one
query at a time: pg queues a second query sent to a busy client and warns that
its next major version refuses it. So the bound `selectPage` reads the rows and
then the count, while the unbound one still reads both side by side, each on
its own pooled connection. `getReadGroupingCapabilities` always reads a grouped
read's joined sources in order, because a grouped read always holds one client:
its own transaction or the caller's `tx`.

`@lcabrera/ui`'s route loader needs no change. It returns the first page as a
promise it does not await, so a transaction wrapped around the whole loader
would commit before that read runs. The transaction belongs inside the
source's `fetchPage`, and the loader already passes that the request it needs
to find the tenant.

## Consequences

- The ADR-051 trap now applies to the reader. Calling the unbound reader inside
  a `withTenant` block runs on another connection with no tenant, sees no rows
  under forced security, and nothing reports it. Binding once per request and
  using only the bound object keeps every read of that request in the
  transaction, which per-call `tx` would have left to each call site.
- The bound functions are rebuilt for each call to `inTransaction`. That costs
  the closures and no query.
- A caller who wants a grid's first page in a tenant's transaction wraps the
  source's `fetchPage` per request rather than handing `reader.source` to the
  route loader unchanged.
- A grouped read sets `statement_timeout` transaction-locally (ADR-066). On a
  caller's `tx`, that setting stays for the rest of the caller's transaction.
- The grouped page answers a failed read with an error page, so a caller's
  transaction can be left aborted without a throw. A later statement in it
  fails, and `COMMIT` rolls it back.
- A page with a count costs two sequential round trips on a `tx`, where the
  pool path pays one parallel pair.
- `inTransaction` is public surface and can be removed only in a breaking
  release.

## References

- [ADR-050](./ADR-050-server-error-translation-and-result-contract.md) — the
  error contract every executor keeps, unchanged here.
- [ADR-051](./ADR-051-with-transaction-and-tx-executor-option.md) — the optional
  `tx` this carries to the reader.
- [ADR-066](./ADR-066-grouping-guard-rails-and-per-query-timeout.md) — the
  transaction-local timeout of a grouped read.
- [#1935](https://github.com/luciocabrera/lcabrera-stack/issues/1935) — the
  issue.
