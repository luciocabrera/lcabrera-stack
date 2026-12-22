FALSE_POSITIVE

Evidence: The interpolated value at `packages/server/src/testing/scratchDatabase.service.ts:68` cannot carry SQL, and no untrusted input reaches it.

- **The sink:** line 68 runs `CREATE DATABASE ${database}`, where `database` is `toSafeName(name)` (line 52). Nothing else is interpolated.
- **The sanitiser:** `packages/server/src/tenancy/to-safe-name.util.ts` calls `assertSafeIdentifier`, then `quoteIdentifier`. `packages/server/src/db/query-builder/assert-safe-identifier.util.ts` throws unless the whole string matches `/^[a-z_][a-z0-9_]*$/`. `packages/server/src/db/query-builder/quote-identifier.util.ts` then wraps it in double quotes and doubles any `"`.
- **The sanitiser's tests:** `packages/server/src/tenancy/to-safe-name.util.test.ts` pins the refusal of `app"; DROP ROLE x; --`, `App`, `o'brien` and the empty string.
- **Parameterisation is not available:** `CREATE DATABASE` is a utility statement that takes no bind parameters for the database name, so allow-list plus quoting is the correct form.
- **The callers:** only `packages/server/src/audit/audit.integration.test.ts:155` and `packages/server/src/tenancy/tenancy.integration.test.ts:154` call `useScratchDatabase`. Both pass a string literal joined to `SUFFIX`, which is `process.pid` and `Date.now()` (digits and an underscore).
- **Reachability:** the module is a test helper. The only non-test reference under `packages/server` is its listing in `packages/server/src/INVENTORY.md`, and the analyzer itself reports `reachable_from_entry: false` and `reachable_from_untrusted_source: false`.

Check: Six attacks tried, all failed.

1. **Injection through `name`** (`to-safe-name.util.ts`, `assert-safe-identifier.util.ts`, `quote-identifier.util.ts`): failed because the allow-list admits only `[a-z0-9_]` and throws at line 52, before `beforeAll` is registered, so the query never runs on a bad name.
2. **Regex bypass with a trailing newline or multiline input** (`assert-safe-identifier.util.ts`): failed because the pattern has no `m` flag, and a JavaScript `$` without it matches only at the true end of input.
3. **A caller passing external input** (searched the whole tree for `useScratchDatabase|scratchDatabase`, excluding `docs/agents/adjudications/`): failed because the only two callers are the integration tests above, passing constants plus pid and timestamp.
4. **Taint through `SERVER_TEST_DATABASE_URL`** (`scratchDatabase.service.ts` lines 17, 51, 57–65): failed because the variable feeds only the `pg` connection string and the stubbed `DB_*` variables, never the SQL text. `DB_NAME` gets the raw `name`, but as a connection parameter.
5. **A future edit passing an unsafe name**: failed because sanitisation sits inside `useScratchDatabase` itself, so any new caller gets a throw, not an injection.
6. **Sibling sinks in the same file** (lines 70, 83, 84): failed because `ownerRole` and every entry of `droppedRoles` also go through `toSafeName`. Line 77 runs `migration()`, which is test-authored SQL by design and is not the flagged line.
