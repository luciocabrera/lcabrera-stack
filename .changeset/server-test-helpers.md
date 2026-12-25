---
'@lcabrera/server': minor
---

Adds two helpers for an app's own tests, under `@lcabrera/server/test-helpers/*`. Each one runs every check, then throws one `Error` that lists every failure, and neither imports a test runner.

- `assertTenantIsolation({ appRole, schema, seed, tables, tenantId, tenants, userId })` creates a second tenant, runs `seed` in it as the app role, and checks each of `tables` from the first tenant: row-level security is enabled and forced, a read of the second tenant's rows finds none, an update or a delete of them changes none, and an insert naming the second tenant is refused with `42501`. It calls `login_memberships` and `login_temporary_passwords` with `userId` and expects none of the second tenant's rows back. Then, on the same connection, which had a tenant in the transaction before, it reads and inserts with no tenant set, which a policy without `NULLIF` fails with `22P02`. Both transactions are rolled back, so the second tenant and the seed's rows are gone afterwards. It connects through the package's pool, as a role that may insert a tenant row and `SET ROLE` to `appRole`.
- `assertRoutesRefused({ handler, headers, open, paths })` sends each path as a `GET` through a request handler `(request) => Response | Promise<Response>` with `headers`, such as the session of a person who holds no permission, and expects `403` from every path not in `open` and anything else from an open one. It throws a `RangeError` before any request for an empty `paths`, or for an `open` path that `paths` does not list.
