FALSE_POSITIVE

Evidence:

- **The flagged line:** line 84 of `packages/server/src/testing/scratchDatabase.service.ts` runs `server.query(\`DROP ROLE IF EXISTS ${droppedRoles.join(', ')}\`)`. Postgres cannot take a role name as a bound parameter, so the template string itself is not the bug. What matters is whether anything unchecked can reach it.
- **Where the values come from:** `droppedRoles` is a local constant built on line 54 as `[...roles, owner].map((role) => toSafeName(role))`. Nothing else writes to it, so every element goes through `toSafeName` before line 84 sees it.
- **What `toSafeName` does** (`packages/server/src/tenancy/to-safe-name.util.ts`): it first calls `assertSafeIdentifier`, which throws unless the name matches `/^[a-z_][a-z0-9_]*$/` (`db/query-builder/assert-safe-identifier.util.ts`). It then wraps the name in double quotes and doubles any quote inside it (`db/query-builder/quote-identifier.util.ts`). A name that passes contains no quote, semicolon, space or comma, so it cannot break out of its identifier.
- **The join:** the `', '` separator is a constant in the code. The query can only ever be a comma-separated list of checked, quoted identifiers.
- **Tests:** `to-safe-name.util.test.ts` shows `'app"; DROP ROLE x; --'`, `"o'brien"`, `'App'` and the empty string all being rejected with "Unsafe identifier".
- **Callers:** the only two are `audit/audit.integration.test.ts:155` and `tenancy/tenancy.integration.test.ts:154`. Both pass names built in the test file from fixed text plus `SUFFIX`, which is the process id and a timestamp.
- **The analyzer's own trace:** it has only a sink step and no source, and reports `reachable_from_untrusted_source: false` and `reachable_from_entry: false`. This is test-only code.

Check: The finding would be real if some caller or code path could put an unchecked string into `droppedRoles` or the `DROP ROLE` text, for example a role pushed after line 54 or a second call that skips `toSafeName`. I looked for one in `packages/server/src/testing/scratchDatabase.service.ts`, in every caller found by a repo-wide grep for `useScratchDatabase` (`packages/server/src/audit/audit.integration.test.ts`, `packages/server/src/tenancy/tenancy.integration.test.ts`), and in `packages/server/src/tenancy/to-safe-name.util.ts`, `packages/server/src/db/query-builder/assert-safe-identifier.util.ts` and `packages/server/src/db/query-builder/quote-identifier.util.ts`. It is not there: every element is checked by the identifier pattern and quoted before it is interpolated.
