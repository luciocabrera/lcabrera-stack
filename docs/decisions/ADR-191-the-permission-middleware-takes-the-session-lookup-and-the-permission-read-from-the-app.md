---
governs:
  - ui
---

# ADR-191 — The permission middleware takes the session lookup and the permission read from the app

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#1830](https://github.com/luciocabrera/lcabrera-stack/issues/1830), parent [#1819](https://github.com/luciocabrera/lcabrera-stack/issues/1819)

**Relates to:** [ADR-038](ADR-038-public-package-topology-by-runtime.md), [ADR-039](ADR-039-duplicate-over-undeclared-edges.md), [ADR-166](ADR-166-support-users-tenants-a-change-log-and-permissions-without-owning-a-table.md)

## Context

ADR-166 puts the route check in `@lcabrera/ui/server`, because it needs the
router context and `redirect`, and says the middleware reads a session's
permissions once per request inside `withTenant`. The functions that do the
reading, `findSession`, `withTenant` and `loadUserPermissions`, are in
`@lcabrera/server`, and `@lcabrera/ui` does not depend on it.

Making it a dependency is not open. `@lcabrera/server` imports `node:crypto` and
depends on `pg`, and `check:public-api` fails `@lcabrera/ui` for any runtime
dependency whose source imports a `node:` builtin. That is the edge ADR-038
removed: every install of a component library would pull a Postgres driver.

## Decision

**The app passes the two reads in, and the package decides what they mean.**
`createPermissionsMiddleware` takes `findSession`, `loadPermissions` and
`loginPath`. It calls `findSession({ context, request })` once per request. For
a session whose `scope` is `null` it calls `loadPermissions({ context, session })`
once, and the app's function runs `loadUserPermissions` inside `withTenant`
for the session's tenant. The middleware puts a `RouteAccess` on
`permissionsContext`. It throws at creation when `loginPath` is not a path on this
site, checked by the same parser the cookie action applies to its
`currentUrl`, because a relative `login` would send each refusal to a
different address under the current path.

**A scoped session is a state with no permission set.** `RouteAccess` is a union
of `none`, `scoped` with its `scope`, and `full` with its keys, each with the
login path. A session with any `scope` other than `null`, `''` included, never
reaches `loadPermissions`, and the `scoped` member has no field a set could be
put in. `requirePermission` therefore refuses a scoped session without reading
any key, so an owner's scoped session is refused like anyone's.

**The session shape is the one field the package reads.** `PermissionsSession` is
`{ scope: null | string }`, written in this package. A session from
`findSession` in `@lcabrera/server` fits it by structure, and the middleware is
generic over the rest, so `loadPermissions` receives the session exactly as the
app's `findSession` answered it.

**`requirePermission({ context, key })` throws or returns the keys.** With no
session it throws `redirect(loginPath)`. With a scoped session, or a full
session without the key, it throws `new Response(undefined, { status: 403 })`.
With the key it returns the session's keys, which a read limited to a person's
own rows needs next. It takes one argument object, as the package's other
functions with more than one input do.

**The context has no default value.** A route that calls `requirePermission`
where no middleware set the context gets the `Error` React Router throws for an
unset context, and answers 500. It never gets through.

## Consequences

- Every app writes its own `findSession` and `loadPermissions`. Each is a few
  lines over `@lcabrera/server`, and the README shows them, but nothing checks
  that an app's `loadPermissions` really sets the tenant.
- Refusing a session whose membership is no longer active is the app's
  `findSession`'s job. The middleware cannot tell such a session from a valid
  one, so a `findSession` that skips the check admits it.
- The 403 is a `Response`, not `data()`. `data(undefined, …)` thrown from a
  resource route fails React Router's JSON encoding and answers 500, and
  `data(null, …)` needs a `null` value the lint config refuses. A `Response`
  goes out as an empty 403 from a resource route and reaches the error boundary
  as a route error response with status 403 from any other.
- `PermissionsSession` duplicates the one field it needs from the session type in
  `@lcabrera/server`. A rename of `scope` there is a type error in the app that
  passes one to the other, not in either package.
- The middleware runs for every request the server answers for a matched URL:
  each document request, and each `.data` request a navigation, a fetcher or a
  form submission makes. `findSession` runs on public routes too, and for a
  session whose `scope` is `null` so does `loadPermissions`, whether or not the
  route calls `requirePermission`. Wired over `withTenant` as the README shows,
  that is one transaction for the keys on every such request from a person with
  a full session, including requests to pages that check no permission. React
  Router runs no middleware for a URL that matches no route, and the route's own
  `requirePermission` is the only check that refuses.

## Alternatives considered

- **Depend on `@lcabrera/server`.** Rejected: `check:public-api` fails it, and it
  brings back the browser-to-Postgres edge ADR-038 removed.
- **An optional peer dependency on `@lcabrera/server`.** Rejected: the closure
  check reads `dependencies` only, so it would pass while `@lcabrera/ui/server`
  imported Node-only code, and the published types of `@lcabrera/ui` would name
  a package an install may not have (ADR-039).
- **Take `withTenant` and the schema instead of `loadPermissions`.** Rejected:
  the package would then build the permission read from parts, and still could
  not check the app's membership rule. One function from the app covers both
  and leaves the transaction to the code that owns it.
- **Load the permissions in `requirePermission`.** Rejected: a route that checks
  two keys, or a loader and an action in one request, would read them more than
  once, and a scoped session would need the same refusal written in a second
  place.
- **A context with a `none` default.** Rejected: a route mounted outside the
  middleware would redirect every request to the login page, including a
  signed-in person's, instead of failing where the wiring is wrong.
- **`requirePermission(context, key)` with two arguments.** Rejected: the
  package's other functions with more than one input take one argument object,
  and a later option, such as a second key, then needs no new signature.
