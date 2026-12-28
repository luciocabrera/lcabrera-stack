# `src/errors/` Architecture

This package's typed error vocabulary. One job: **a driver error never leaves this
package untranslated, and an error class never leaves the server.**
[ADR-050](../../../../docs/decisions/ADR-050-server-error-translation-and-result-contract.md)
is the decision; this file is how it is built.

There are two families here, and the split matters:

- **Translated driver rejections** — everything under `PersistenceError`. The
  database rejected something.
- **Refusals this package raised itself** — everything under
  `QueryRefusedError`. It is thrown directly for a column outside
  `allowedColumns` or a keyset cursor that does not match its sort
  ([ADR-145](../../../../docs/decisions/ADR-145-refuse-a-column-outside-allowedcolumns-with-a-typed-error.md)),
  and for a join or a group filter the builder will not build
  ([ADR-143](../../../../docs/decisions/ADR-143-join-along-a-foreign-key-and-filter-a-flat-grouped-result.md)),
  and `GroupingRefusedError` extends it for a grouped read, adding the
  estimated rows
  ([ADR-066](../../../../docs/decisions/ADR-066-grouping-guard-rails-and-per-query-timeout.md)).
  Nothing came from the driver, and most instances are raised before a
  connection is even borrowed. Each carries a closed `reason` and the `column`
  the refusal is about.

The subclass exists because `grouping-refused` is a published serialised kind
with its own reason vocabulary, which a client branches on; the base class
carries the shared fields, so the two do not duplicate them.

No refusal extends `PersistenceError`.
Widening the base to cover a pure pre-flight refusal would stop
`instanceof PersistenceError` meaning "the database rejected this", which is the
one thing it is for. `toSerializableDbError` is what covers both families in one
call.

## The shape

```
pg rejection ──▶ mapDbError ──┬─ 23505 ─▶ UniqueConstraintViolationError ─┐
                              ├─ 23503,
                              │  23001 ─▶ ForeignKeyViolationError ───────┤─▶ extends PersistenceError
                              ├─ 57014 ─▶ QueryCanceledError ────────────┤
                              └─ else ──▶ PersistenceError ───────────────┘

allow-list,
keyset cursor ─▶ QueryRefusedError ─────────────┐
grouping guard ─▶ GroupingRefusedError ─────────┤─▶ extends QueryRefusedError (never PersistenceError)
                  (adds estimatedRows) ─────────┘

typed error or refusal ─▶ mapDbError ─▶ the same instance, unchanged

any of them  ──▶ toSerializableDbError ──▶ SerializableDbError (plain data)
```

Subclassing is what makes `error instanceof PersistenceError` the single check
that catches every translated failure, including a SQLSTATE this package starts
naming later, and `error instanceof QueryRefusedError` the single check for
every refusal. `toSerializableDbError` tests `GroupingRefusedError` before its
base.

`57014` is named for the **SQLSTATE, not the cause**: `statement_timeout` raises
it and so does `pg_cancel_backend`, so `StatementTimeoutError` would be a claim
the code cannot support.

`23001` is what Postgres reports, from version 18 on, when `ON DELETE RESTRICT` or
`ON UPDATE RESTRICT` refuses a change; before that it reported `23503`. Both are
one class, so a caller's "still in use" branch does not depend on how the key was
declared or on the server's version, and `fields.code` keeps the difference. A
trigger can raise `23001` too, as `system_role_guard` does; the guard sets no
constraint name, so its error carries no `fields.constraint`.

A foreign key refuses in two directions: a write that names a missing parent, and a
delete or update of a parent that is still referenced. Under no action both are
`23503`, and Postgres names the same schema, table and constraint for both. The
message and `detail` differ, but they are in the server's language. The source line
Postgres reports differs too, but it moves between versions. So the error carries no
direction. The class has one message for both codes, and it has to stay true of
either direction, because `toSerializableDbError` sends it to the client.

`db/run-query.util.ts` applies `mapDbError` for every executor, so a consumer of
`selectRows`/`insertRow`/… inherits this without doing anything. Reach for
`mapDbError` directly only when you run SQL through `getPool` yourself.

## Crossing a loader or action boundary

`toSerializableDbError` maps any of the above to `SerializableDbError`, a plain
discriminated union with a `kind`, and that mapping is not optional at the edge.
React Router single fetch drops functions, so a class instance arrives at the
client with no prototype — every `instanceof` there is false, and `Error.message`
is a **non-enumerable** own property, so it is gone outright. The class serializes
to a shape the client cannot recognise, silently, with no error anywhere.

The `query-refused` arm does not carry the error's message either: it carries a
fixed sentence per `reason`, so the column the request named stays on the
server-side error and out of the body. The `grouping-refused` arm does the same
through `toGroupingRefused`: `GROUPING_REFUSALS` holds a sentence for every
grouping reason, and whether the reason keeps `column`. Only the reasons raised
after the allow-list accepted the column keep it; `unknown-column` and
`duplicate-keys` can be raised before it, so they never do. Its fallback arm carries none of the
original message. An untranslated throw is by
definition one this package never vetted, so forwarding its text would reopen the
leak the translation layer exists to close.

## What crosses out of here, and what does not

| Carried on the error   | Withheld                                           |
| ---------------------- | -------------------------------------------------- |
| A safe message of ours | pg's message (names tables, columns, indexes)      |
| `fields.code`          | pg's `detail` — it **quotes the offending values** |
| `fields.constraint`    | anything else off the driver error                 |
| `fields.column`        |                                                    |
| `cause` (server-only)  |                                                    |

`detail` is withheld at the source rather than redacted at the edge, because
redaction only holds until the first consumer forgets. `cause` keeps the whole
original rejection reachable for a server log, which is where a developer reads it.

## What looks wrong and is not

**Narrowing is structural, never `instanceof pg.DatabaseError`.** A consumer can
resolve two copies of `pg` — its own plus a transitive one — and `instanceof` is
then false for an error this package must still recognise. `hasPostgresErrorCode`
and `readPgErrorFields` both narrow structurally for that reason.

**`mapDbError` returns an already-translated error unchanged.** The executors
compose (`selectFilterOptions` → `selectDistinctRows` → `selectRows`), so one
rejection meets it more than once; re-wrapping would bury the specific type under a
generic `PersistenceError` and grow the `cause` chain per hop.

**`mapDbError` returns a refusal unchanged too, so its return type is
`PersistenceError | QueryRefusedError`.** A refusal raised inside a `try` whose
`catch` calls `mapDbError` would otherwise come out as a generic
`PersistenceError` and serialise as `db-failed`, a database failure, instead
of `query-refused` or `grouping-refused`. The union is the honest type: a refusal is not a
`PersistenceError`, so a caller reading `fields` narrows with `instanceof
PersistenceError` first.

## Files

| File                                   | Role                                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------- |
| `map-db-error.util.ts`                 | **Public entry point.** SQLSTATE → typed error; idempotent; refusals pass through      |
| `persistence.error.ts`                 | **Public.** The base class and the fallback                                            |
| `unique-constraint-violation.error.ts` | **Public.** `23505`                                                                    |
| `foreign-key-violation.error.ts`       | **Public.** `23503`, and `23001` for a `RESTRICT` refusal                              |
| `query-canceled.error.ts`              | **Public.** `57014` — named for the code, since `pg_cancel_backend` raises it too      |
| `grouping-refused.error.ts`            | **Public.** A grouped read this package refused; carries `reason`, `column`, the bound |
| `query-refused.error.ts`               | **Public.** A column or keyset cursor this package refused; carries `reason`, `column` |
| `to-serializable-db-error.util.ts`     | **Public entry point.** Any of the above → the plain union a loader may return         |
| `has-postgres-error-code.util.ts`      | **Public.** Generic SQLSTATE narrowing for a code this package does not name           |
| `errors.types.ts`                      | **Public.** `PgErrorFields`, the two refusal reasons, `SerializableDbError`            |
| `read-pg-error-fields.util.ts`         | Private. Lifts those fields off an unknown rejection                                   |
| `errors.constants.ts`                  | Private. The SQLSTATEs `mapDbError` names, and the fixed sentence per refusal reason   |
| `is-query-refusal-reason.util.ts`      | Private. Narrows a refusal's `reason` to the query vocabulary                          |
| `to-grouping-refused.util.ts`          | Private. A `GroupingRefusedError` → its `grouping-refused` member                      |

## Why there is no barrel

Every subpath in the three built public packages is exported per file, and this
package contains no barrel at all. Adding one here would create a second
resolution path that no command in this repo exercises — the hazard
`publish:verify` exists for. `@lcabrera/utils` exports its own `./errors/*` the
same way.
