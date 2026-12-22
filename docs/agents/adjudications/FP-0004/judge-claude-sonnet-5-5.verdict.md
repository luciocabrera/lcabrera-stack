FALSE_POSITIVE

Evidence:

- **Flagged code:** `packages/server/src/testing/scratchDatabase.service.ts:69` interpolates `ownerRole` into `CREATE ROLE ...`. Line 68 does the same with `database`. `CREATE ROLE` cannot take bind parameters, so identifier interpolation is the only way to write it.
- **Sanitization:** `ownerRole` is `toSafeName(owner)`. `toSafeName` in `tenancy/to-safe-name.util.ts` calls `assertSafeIdentifier`. That function throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. It then calls `quoteIdentifier`, which wraps the name in double quotes and doubles any embedded quotes. A value that reaches the query is therefore a lowercase word, already quoted.
- **Source of the input:** the only callers are `audit.integration.test.ts:155` and `tenancy.integration.test.ts:154`. Both pass constants built from literals plus `SUFFIX`, which is `pid_Date.now()`. No request or user data reaches it.
- **Analyzer's own data:** `reachable_from_entry` and `reachable_from_untrusted_source` are both false. The rule text says these candidates do not prove attacker control or missing sanitization. The file is test-only scratch-database setup.

Check: The finding would be real if `owner` or `name` came from untrusted input, or if `toSafeName` could be bypassed or had a weak pattern. I searched `useScratchDatabase(` across `packages/`. I also read `to-safe-name.util.ts`, `assert-safe-identifier.util.ts` and `quote-identifier.util.ts` in `packages/server/src/db/query-builder/` and `tenancy/`. I found only the two test callers above, which use constant names, and the validator is a strict allowlist. Neither condition is present.
