---
'@lcabrera/server': minor
---

Run a transaction as an actor and a tenant. `withTenant({ tenantId, run })` opens a transaction with `app.tenant_id` set, and `withActor({ actor, tenantId, run })` sets `app.actor_id` and `app.actor_kind` as well, for row-level security policies and change-log triggers to read. `setActor({ tx, actor, tenantId })` does the same on a transaction you already hold, and throws rather than switch a transaction that already runs for another tenant. Every setting goes through `set_config(…, true)` with bound parameters, so it ends with its transaction and a pooled connection returns to the pool with no tenant and no actor, after a commit, a rollback or an aborted transaction. A missing or non-uuid `tenantId`, an actor kind other than `user`, `visitor`, `script` or `system`, or a `user` id that is not a uuid throws a `RangeError` before a connection is borrowed. An actor id is sent as text.

`resolveTenant({ env, schema, table })` is the single-tenant form: it reads `TENANT_KEY` and returns the `id` of the row of your tenants table whose `key` equals it, failing with a message when the variable is unset or no row has the key. Call it once at startup. `readTenantKey` in `db/env.schema` reads the variable alone; `readEnvConfig` does not include it, so the pool never requires it. `Actor` and `ActorKind` are exported from `db/db.types`.
