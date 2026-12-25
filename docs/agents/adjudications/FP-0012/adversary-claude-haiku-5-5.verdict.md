FALSE_POSITIVE

Evidence:

- The flagged line is `throw redirect(access.loginPath);` in `packages/ui/src/utils/permissions/requirePermission.util.ts:16`. The target is `access.loginPath`, which is not request-derived.
- `loginPath` is written in one place only: `packages/ui/src/entry/createPermissionsMiddleware.util.ts`. It is a closed-over constant from the factory's arguments (lines 36, 51, 54, 60). The only `context.set(permissionsContext, …)` calls in the tree are in that file. Nothing reads `loginPath` from the request, the URL or the session.
- `createPermissionsMiddleware` checks the value at creation (lines 38–42) with `parseCurrentPath`, and throws if it is not a path on this site.
- `parseCurrentPath` (`packages/ui/src/routing/actions/parseCurrentPath.util.ts`) rejects every form that would leave the site. It requires a leading `/` that is not `//`, no backslash, and printable ASCII only, so tabs and newlines are refused. It also rejects any parsed pathname that starts with `//`, which catches `/.//host` and `/a/..//host`.
- The test `createPermissionsMiddleware.util.test.ts:81–101` covers the bypass forms: `//example.test`, `/\example.test`, `/.//example.test`, `https://…`, `sign-in` and `/sign in`. Each one throws at creation.
- The ADR (`ADR-191`, lines 37–40 and 55–57) states the same contract: `loginPath` is an app-set path on this site, and a scoped or missing session goes to it.
- Every `createPermissionsMiddleware(` and `requirePermission(` call in the non-doc tree is either a test or the README example, and the README's `loginPath` is the literal `'/login'`.

Check: I searched these files by path. `requirePermission.util.ts` and its test, `createPermissionsMiddleware.util.ts` and its test, and `parseCurrentPath.util.ts`, to check the source and the bypass cases. I grepped the whole tree for `loginPath`, `permissionsContext`, `createPermissionsMiddleware(` and `requirePermission(` to find other setters and callers. Attacks tried: (1) request-controlled `loginPath` via a caller, which no caller does; (2) protocol-relative or backslash bypass of the validator, which the parser and tests refuse; (3) another writer of `permissionsContext` that could inject a value, of which there is none. Each failed. The finding is an unverified candidate that the code's own validation already handles, and the analyzer's trace shows only the sink with no source.
