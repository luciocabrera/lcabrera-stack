---
'@lcabrera/server': minor
---

A login session can carry a scope and a tenant. `createSession` takes an optional `scope`, a non-empty text that limits the session to one purpose, and an optional `tenantId`, a uuid that binds it to one tenant. Each is stored only when given, and an empty `scope` or a `tenantId` that is not a uuid throws a `RangeError` before any query. `findSession` now answers `{ userId, expiresAt, scope, tenantId }`, with `null` for a session made without them.

A session table made before this release needs no migration. `findSession` answers `scope: null` and `tenantId: null` for a table without those columns, and `createSession` writes the same statement as before when neither is passed. Passing one to a table without its column throws a typed error rather than dropping it. The README shows the two columns, `scope text CHECK (scope <> '')` and `tenant_id uuid`, and the `ALTER TABLE` that adds them.

`endUserSessions` takes an optional `tenantId` and then ends the user's sessions in that tenant only, keeping those in any other tenant and those with no tenant.
