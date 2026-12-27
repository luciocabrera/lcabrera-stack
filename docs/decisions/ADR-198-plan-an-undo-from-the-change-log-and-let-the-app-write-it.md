---
governs:
  - server
---

# ADR-198 — Plan an undo from the change log, and let the app write it

**Status:** Accepted

**Date:** 2026-12-27

**Issue:** [#2199](https://github.com/luciocabrera/lcabrera-stack/issues/2199), with [#2198](https://github.com/luciocabrera/lcabrera-stack/issues/2198); parent [#1819](https://github.com/luciocabrera/lcabrera-stack/issues/1819)

**Relates to:** [ADR-157](ADR-157-keep-login-sessions-in-the-apps-table-and-let-the-database-clock-end-them.md), [ADR-166](ADR-166-support-users-tenants-a-change-log-and-permissions-without-owning-a-table.md)

## Context

ADR-166 gave `@lcabrera/server` the SQL that fills `audit_log`, and nothing that reads
it. The log holds the old value of every change, so an app can show its history and go
back to an earlier version. Both need knowledge that belongs to the trigger: how it
encodes an insert, an update and a delete, what it leaves out of a redacted column, and
which columns tell the order of writes.

## Decision

**`readAuditLog` reads and `planAuditRevert` plans. Neither writes.** The plan is a list of
updates, deletes and inserts with their values. The app validates and runs them in the
same transaction. Only the app knows whether an old value is still valid, and a write
that goes through it is logged under the person who asked for it, so it can be undone too.

**The caller names the tables that may go back.** A table that is not named refuses the
whole plan, and leaving one out on purpose takes `skipTables`. A partial undo that nobody
asked for would look like a complete one.

**A plan is one step per row, not one per entry.** The entries of a row are folded into
what it was before the first of them. A row deleted and inserted again under the same key
is an update, which is what saving a list by clearing it looks like.

**"Changed since" goes by the entry id, not by `at`.** `at` is the start of the
transaction, and a transaction that began earlier can write the row later. The id is a
`uuidv7()`, made when the entry is written, and the row's lock keeps two writers of one
row apart. For an update only a later change to a column that goes back counts: otherwise
one edit to a wide settings row would flag every older entry.

**The planner locks the rows it reads** with `FOR UPDATE`, so nothing changes between the
plan and the write.

**The tenant is a condition of each query as well as a policy**, so a role that bypasses
row-level security gets the same answer.

**Key values are compared as text**, because the log holds a `bigint` as a JSON number and
`pg` answers it as text. A logged number with more digits than JavaScript keeps is
answered as text too, so an undo cannot store a rounded one.

**The documented index is `(tenant_id, table_name, at)`.** The `jsonb` operators are not
marked leakproof, so under row-level security Postgres does not use an index on `row_key`
or `changes` for the app role. A read for named rows picks the entries of their tables in
a materialized step, because otherwise Postgres may walk the whole log in time order.

## Consequences

- The app writes the code that runs the steps, for each table it allows.
- The history of one row reads every entry of its table in the tenant. The cost grows with
  the table's log, not with the row's.
- A redacted column blocks an undo unless the app tells the planner to ignore it. On an
  insert or a delete the log stores a redacted value and an empty one alike, so the app
  must name the redacted columns a second time, outside the trigger.
- One step per row gives an order that foreign keys accept in nearly every case, but not
  in all. A row written before and after the row it refers to needs a deferrable key.
- The lock needs the `UPDATE` privilege, also to only show a plan.

## Alternatives considered

- **A function that writes the undo itself.** Rejected: it would skip the app's validation
  and any work the app does with a write.
- **A generated SQL function per table.** Rejected: another migration for each table, and
  no way to show the values before they are written.
- **One step per entry, in reverse.** Its order always satisfies foreign keys. Rejected:
  a row written three times would show three confirmations, two of them for values that
  never return.
- **Refuse when the row changed again.** Rejected: going back to an older version is often
  the point, so the plan reports it and the app decides.

## References

- The package's `README.md`, "Read the change log" and "Undo a change"
- [PostgreSQL: rules and privileges, on `LEAKPROOF`](https://www.postgresql.org/docs/current/rules-privileges.html)
- [PostgreSQL: `uuidv7()`](https://www.postgresql.org/docs/current/functions-uuid.html)
