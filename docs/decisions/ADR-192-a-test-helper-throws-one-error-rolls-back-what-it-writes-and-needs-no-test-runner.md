---
governs:
  - server
---

# ADR-192 — A test helper throws one error, rolls back what it writes, and needs no test runner

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#1829](https://github.com/luciocabrera/lcabrera-stack/issues/1829), parent [#1819](https://github.com/luciocabrera/lcabrera-stack/issues/1819)

**Relates to:** [ADR-166](ADR-166-support-users-tenants-a-change-log-and-permissions-without-owning-a-table.md)

## Context

ADR-166 puts two test helpers in `@lcabrera/server`, published from a test-only entry:
one checks that one tenant never sees another's rows, and one walks a list of paths
through a request handler `(request) => Response | Promise<Response>` as a person who holds no
permission. It leaves three things open: how a helper reports a failure, what it may
leave behind in the database it checks, and how it can see a policy without `FORCE`.

That last one has a constraint the other two do not. `FORCE ROW LEVEL SECURITY` only
changes what the table's owner sees. The app role is not the owner, so no query it runs
behaves differently without `FORCE`. In the documented setup the owner bypasses
row-level security, because it owns the two login functions, so no query run as the
owner shows it either.

## Decision

**The helpers ship as `@lcabrera/server/test-helpers/assert-tenant-isolation.util` and
`@lcabrera/server/test-helpers/assert-routes-refused.util`.** One subpath each, like every
other helper. `src/testing/` stays the package's own suite support and stays out of the
tarball; `src/test-helpers/` ships.

**Each helper runs every check, then throws one `Error`** whose message is a title and
one line per failure. Neither imports a test runner, so the package declares no peer
dependency on one, and the helpers work under any runner that fails a test on a thrown
error.

**The isolation helper changes nothing it does not roll back.** It borrows one
connection from the package's pool and runs two transactions on it, and both end in
`ROLLBACK`. The first creates the second tenant, runs the caller's seed in it as the app
role, and probes it. The second probes with no tenant set. Each probe runs inside a
savepoint it rolls back to and then releases, so a refused statement does not end the
transaction and the probes of many tables do not stack up subtransactions.

**`FORCE` is read from the catalog**: `relrowsecurity` and `relforcerowsecurity` in
`pg_class`, for every table the caller names.

**The no-tenant case runs on the same connection, after a transaction that had a
tenant.** The setting then reads as `''`, as it does on a pooled connection in
production. On a fresh connection it reads as `NULL`, and a policy that casts it without
`NULLIF` passes there.

**The expected outcomes are exact.** An insert naming another tenant, or made with no
tenant, must be refused with `42501`. A read, an update or a delete of another tenant's
rows must reach no row, and a `42501` refusal for lack of a grant counts as reaching
none. Any other error code is a failure, so `22P02` from a missing `NULLIF` and `23502`
from a missing policy both fail.

**A check that could pass on nothing fails instead.** The seed must leave a row of the
second tenant in every named table, read as the second tenant. The route walk throws a
`RangeError` for an empty list of paths, and for an open path it would not walk.

## Consequences

- The pool's role must insert into the tenants table and `SET ROLE` to the app role. A
  suite that connects only as the app role cannot use the isolation helper; in a test
  database, the superuser that runs the migrations can.
- The seed must write through the `tx` it is given. The helper holds a connection for the
  whole check, so on a pool of one any other query waits until it times out.
- The login check is only as strong as the seed. If the seed writes no `active` or
  `invited` membership and no usable temporary password for someone other than the
  given person, a login function that ignores its argument still passes.
- A failure is text. A runner shows the message, not a structured diff.
- Only the tables and paths the caller lists are checked, as ADR-166 already says.

## Alternatives considered

- **Assert with Vitest's `expect`.** Rejected: it makes a test runner a peer dependency
  of a Node package for two functions, and ties every consumer's suite to that runner.
- **Commit the second tenant and delete it afterwards.** Rejected: a change-log trigger
  writes `audit_log` rows the helper does not know about, and a delete that misses one
  leaves the database changed. A rollback removes everything the seed caused.
- **Detect a missing `FORCE` by probing as the table's owner.** Rejected: in the
  documented setup the owner bypasses row-level security, so the probe passes either way.
- **Report the first failure and stop.** Rejected: a broken table usually fails several
  probes at once, and the full list says which part of the setup is wrong.

## References

- [PostgreSQL: row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [PostgreSQL: `set_config`](https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-SET)
