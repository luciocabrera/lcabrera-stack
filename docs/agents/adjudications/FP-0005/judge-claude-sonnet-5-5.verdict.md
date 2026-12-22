FALSE_POSITIVE

Evidence:

- The flagged line is `packages/server/src/testing/scratchDatabase.service.ts:83`. It runs `DROP DATABASE IF EXISTS ${database} WITH (FORCE)` through `server.query`.
- `database` is set at line 52 as `toSafeName(name)`. `droppedRoles`, used on line 84, is built from `toSafeName` as well.
- `toSafeName` (`tenancy/to-safe-name.util.ts`) first calls `assertSafeIdentifier`. That function throws unless the input matches `/^[a-z_][a-z0-9_]*$/`. It then calls `quoteIdentifier`, which wraps the name in double quotes and doubles any embedded quotes.
- So the interpolated value is validated and quoted. It can't carry SQL, and a bad name makes the call throw. Postgres has no bind parameters for DDL identifiers, so this validate-and-quote step is the correct way to build such a statement.
- The only callers are `audit.integration.test.ts` and `tenancy.integration.test.ts`. Both pass constants built from a literal prefix plus `process.pid` and `Date.now()` (`SUFFIX`).
- The function lives in test-support code. The case's reachability data says `reachable_from_entry` and `reachable_from_untrusted_source` are both false.

Check: The finding would be real if a caller passed untrusted or unvalidated text as `name`, `owner` or `roles`, or if `toSafeName` were bypassed. I searched `packages/server/src` for `useScratchDatabase` and `scratchDatabase` and found only the two integration tests. I read `to-safe-name.util.ts`, `assert-safe-identifier.util.ts` and `quote-identifier.util.ts`. I also grepped for the `SCRATCH`, `OWNER` and `APP` definitions. Every caller passes a fixed literal plus a numeric suffix. No path feeds external input into these names, and `toSafeName` is not bypassed.
