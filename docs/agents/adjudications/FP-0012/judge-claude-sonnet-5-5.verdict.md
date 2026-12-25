FALSE_POSITIVE

Evidence:

- **Finding:** The case reports `redirect(access.loginPath)` at `requirePermission.util.ts:16` as a CWE-601 open-redirect candidate. The analyzer's own reachability data says `reachable_from_untrusted_source: false`, and its trace contains only the sink.
- **Where the target comes from:** `loginPath` is not request data. It is a configuration value passed once to `createPermissionsMiddleware` when the app builds its middleware. The middleware copies it unchanged onto `permissionsContext`, and `requirePermission` reads it from there.
- **Validation at creation:** `createPermissionsMiddleware.util.ts:38-42` throws unless `parseCurrentPath(loginPath)` returns a value. `parseCurrentPath` in `routing/actions/parseCurrentPath.util.ts` accepts only strings that:
  - start with `/`;
  - do not start with `//`;
  - contain no backslash;
  - are printable ASCII;
  - resolve to a pathname that does not start with `//`.
- **Result:** Only same-site relative paths can reach `redirect()`, so an absolute URL or a protocol-relative host cannot. The tests in `createPermissionsMiddleware.util.test.ts` (around line 89) cover the rejection of bad values.

Check: The finding would be real if some caller wrote an unvalidated or request-derived value into `permissionsContext`, for example a `context.set(permissionsContext, …)` call that skips the middleware. I grepped all `*.ts` and `*.tsx` files for `permissionsContext` and `loginPath`. The only production writer is `createPermissionsMiddleware.util.ts` (lines 51, 53, 59), and it uses the validated `loginPath`. The other `context.set` calls are in `requirePermission.util.test.ts` and `createPermissionsMiddleware.util.test.ts`, which are tests. `server.ts` exports `permissionsContext`, so an app could in principle set it directly. I found no such code in the repo. The ADR and README describe `loginPath` as a path on this site.
