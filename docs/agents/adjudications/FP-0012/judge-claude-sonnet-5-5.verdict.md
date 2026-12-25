FALSE_POSITIVE

Evidence:

- The flagged line is `throw redirect(access.loginPath)` at `requirePermission.util.ts:16`. The analyzer calls it a non-literal redirect target. Its own `reachability` block says `reachable_from_untrusted_source: false`.
- `loginPath` is not request-derived. In `packages/ui/src/entry/createPermissionsMiddleware.util.ts`, it is a factory option fixed at app startup. The same value is copied into `permissionsContext` on every branch (lines 51, 54 and 60).
- The factory calls `parseCurrentPath(loginPath)` at lines 38–42. It throws at creation if the value is not a path on this site, so an absolute or off-site URL cannot be configured. `createPermissionsMiddleware.util.test.ts:89-98` tests that throw, and line 103 covers a path with a query.
- The docs match the code. ADR-191, `packages/ui/README.md` (around line 1924) and `INVENTORY.md` all say `loginPath` must be a path on this site.
- Within `packages/ui`, `permissionsContext` is set only by that middleware (the Grep for it found no other `context.set`). The other `set` calls are in tests.

Check: The rule would be real if `access.loginPath` could be attacker-controlled. That needs a caller that sets `permissionsContext` with a value taken from the request, or a middleware path that skips the `parseCurrentPath` validation. I searched `permissionsContext` and `loginPath` across the repo's `*.ts` and `*.tsx` files. That covered `packages/ui/src/entry/createPermissionsMiddleware.util.ts`, `packages/ui/src/utils/permissions/*` and `packages/ui/src/server.ts`. Neither exists in this tree. `server.ts` does export `permissionsContext`, so an app could set it directly. That would be the app's own code, not this package.
