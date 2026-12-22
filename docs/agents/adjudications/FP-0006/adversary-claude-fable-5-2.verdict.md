FALSE_POSITIVE

Evidence: The flagged line 84 of `packages/server/src/testing/scratchDatabase.service.ts` interpolates `droppedRoles.join(', ')` into `DROP ROLE IF EXISTS`. Every element of `droppedRoles` comes from line 54, `[...roles, owner].map((role) => toSafeName(role))`, and nothing else is interpolated into that statement.

- **The guard:** `toSafeName` (`packages/server/src/tenancy/to-safe-name.util.ts`) calls `assertSafeIdentifier` and then `quoteIdentifier`. `assertSafeIdentifier` (`packages/server/src/db/query-builder/assert-safe-identifier.util.ts`) throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. `quoteIdentifier` then wraps the name in double quotes and doubles any embedded quote.
- **When it runs:** the guard runs synchronously in the body of `useScratchDatabase`, before `beforeAll` is registered, so an unsafe name throws before any query is sent.
- **The callers:** there are only two, `packages/server/src/audit/audit.integration.test.ts:155` and `packages/server/src/tenancy/tenancy.integration.test.ts:154`. Both pass module constants of the form `audit_owner_${SUFFIX}` / `tenancy_app_${SUFFIX}`, where `SUFFIX` is `${process.pid}_${Date.now()}` — digits and an underscore only.
- **The analyzer's own view:** the case file reports `reachable_from_entry: false`, `reachable_from_untrusted_source: false`, no source in the trace, and severity low. It describes the finding as an unverified syntactic candidate.
- **Why not bind parameters:** PostgreSQL does not accept bind parameters for identifiers in `DROP ROLE`, so allowlist-then-quote is the available correct form.

Check: I could not run anything; every attack below was by reading the code, and each failed.

1. **Unvalidated element reaching the join** (`scratchDatabase.service.ts` lines 45–88): `droppedRoles` is a `const` built only on line 54, never mutated, and every element passes through `toSafeName`.
2. **Regex bypass with a trailing newline or multi-line payload** (`assert-safe-identifier.util.ts`): the pattern has no `m` flag, and in JavaScript `$` without it matches only at the true end of input, so `"a\n; DROP ..."` is rejected.
3. **Metacharacters, quotes, uppercase, empty string** (`assert-safe-identifier.util.test.ts`, `to-safe-name.util.test.ts`): the tests pin rejection of `foo;bar`, `foo"bar`, `foo bar`, `foo.bar`, `*`, `''`, `App`, `o'brien` and `app"; DROP ROLE x; --`.
4. **Empty list producing malformed SQL** (line 54): `owner` is always appended, so the list has at least one element.
5. **Non-string value at runtime** (`quote-identifier.util.ts`): an array or number that coerced past `RegExp.test` would throw at `identifier.replaceAll`, and any string that passes the regex contains no quote to escape.
6. **A caller passing external input** (searched all `*.ts` for `useScratchDatabase`, `scratchDatabase` and `toSafeName`; read `packages/server/src/INVENTORY.md:528`): only the two integration tests call it, with pid/timestamp constants. The file sits under `testing/` and imports `vite-plus/test`, so it is not reachable from a request path.
7. **Environment-controlled input** (`SERVER_TEST_DATABASE_URL`, `CI`): the URL goes only to the `pg` `Client` connection string and to `vi.stubEnv`, never into SQL text; `CI` only gates a skip.
8. **A future caller passing a hostile name:** it would hit the same `toSafeName` throw at call time, before `server.connect()`.
