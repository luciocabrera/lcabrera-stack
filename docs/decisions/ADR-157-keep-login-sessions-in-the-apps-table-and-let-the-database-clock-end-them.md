---
governs:
  - server
---

# ADR-157 — Keep login sessions in the app's table, and let the database clock end them

**Status:** Accepted

**Date:** 2026-12-20

**Issue:** #1731

**Relates to:** [ADR-032](ADR-032-real-coverage-for-the-fallow-gate.md), [ADR-038](ADR-038-public-package-topology-by-runtime.md), [ADR-050](ADR-050-server-error-translation-and-result-contract.md), [ADR-051](ADR-051-with-transaction-and-tx-executor-option.md)

## Context

`signAccessTicket` gives out a login that stays valid until it expires. Ending one
earlier needs a record on the server, and `@lcabrera/server` had no functions for
that. It has never owned a table: every function reads and writes tables the app
names.

## Problem

1. Who owns the session table, and how much of its shape does the package fix?
2. What does a stolen copy of that table give away?
3. Whose clock decides that a session has ended?
4. What does the app see when the database fails while it looks a session up?

## Options considered

1. **A table the package creates and migrates.** The app could not give
   `user_id` its own type or a foreign key to its own users, and the package would
   need a migration runner. Rejected.
2. **A table whose column names the app passes in.** Three more arguments on every
   call, and a swapped pair is a mistake the types cannot see. Rejected.
3. **The app's table, with a schema and table name of its choice and three fixed
   column names.** Chosen.

## Decision

**The app creates the table from documented SQL.** Schema and table are separate
arguments, checked and quoted as `insertRow` does it. The columns are `token_hash`,
`user_id` and `expires_at`. The type of `user_id` is the app's, so a user id is
`string | number`: `pg` answers an `integer` as a number and a `bigint` as text.

**Only the SHA-256 of the token is stored**, as lowercase hex. The token is 32
random bytes, so there is nothing to guess and no reason for a salt or a slow hash,
and an unsalted hash can be the primary key. A copy of the table therefore logs
nobody in.

**The database clock decides expiry, for writing and for reading**, through
`statement_timestamp()`. The clocks of two app servers may differ; both ask the same
database. `now()` would have been the usual choice, but it stands still inside a
transaction, so a session could be found after its end. `clock_timestamp()` moves,
but it is volatile, and Postgres does not use an index on `expires_at` for it.

**A missing or malformed token is answered without a query.** The shape is checked
at run time, because a cookie can decode to something other than text. Everything
else is one read by primary key that writes nothing.

**A database failure is thrown.** `undefined` means "not logged in" and nothing else.
Answering it during an outage would send every visitor to the login page and hide
the cause.

**The tests run against a real Postgres.** A mocked client accepts any SQL, so it
cannot show that an expired row is refused or that a rollback brings a session back.
They are in `*.integration.test.ts`, which the coverage task leaves out because the
job that runs it has no database. Unit tests beside each file cover every branch
without one.

## Consequences

- Every request that needs the user costs one read.
- Nothing removes expired rows by itself. The app calls `deleteExpiredSessions`,
  for example at each login. Until then an expired row only takes up space.
- A session ends at a fixed time, however active the visitor is.
- A wrong clock on the database server moves every expiry.
- The three column names are public API. Changing one breaks every table made from
  the documented SQL.

## Alternatives considered

**Renew a session on use.** Rejected for this version: it adds a write to each
request. It can be added later without changing the table.

**Delete expired rows inside `createSession`.** Rejected: a login would do work its
name does not mention, and the app could not choose when that happens.

**Extend the insert builder with SQL expressions.** The end of a session is computed
by the database, and the builder only binds values. Rejected: a general way to put
raw SQL in a builder whose purpose is to keep it out, for one statement.

## References

- The package's `README.md`, "Keep a login in your own table"
- [PostgreSQL: current date/time](https://www.postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-CURRENT)
