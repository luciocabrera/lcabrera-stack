FALSE_POSITIVE

Evidence: The query at line 83 of `packages/server/src/testing/scratchDatabase.service.ts` is ``server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)``. The only value put into the string is `database`, built on line 52 as `toSafeName(name)`. `toSafeName` in `packages/server/src/tenancy/to-safe-name.util.ts` does two things:

- It calls `assertSafeIdentifier` (`packages/server/src/db/query-builder/assert-safe-identifier.util.ts`), which throws unless the name fully matches `/^[a-z_][a-z0-9_]*$/`. That rules out quotes, spaces, semicolons and every other character that could change the statement.
- It then double-quotes the name with `quoteIdentifier` (`packages/server/src/db/query-builder/quote-identifier.util.ts`).

Postgres won't accept a bound parameter in place of a database name in `DROP DATABASE`, so the analyzer's suggested fix, parameterized bindings, isn't possible here. Strict allowlist checking plus quoting is the right defence for an identifier, and this code already does it. There are only two callers:

- `packages/server/src/audit/audit.integration.test.ts:155`
- `packages/server/src/tenancy/tenancy.integration.test.ts:154`

Both pass fixed names (`server_audit_1822_${SUFFIX}` and `server_tenancy_1821_${SUFFIX}`). `SUFFIX` is the process id and `Date.now()` joined by `_`, so the names contain only digits and underscores after the fixed prefix. The analyzer's own reachability data says the same: `reachable_from_entry: false` and `reachable_from_untrusted_source: false`. The trace has only the sink and no source. This is test-only setup code.

Check: The finding would be real if some caller could get a `name` into line 83 without it going through `assertSafeIdentifier`'s allowlist. That would take one of three things: a `database` value not built by `toSafeName`, a `toSafeName` that skips the assertion, or a looser pattern in `assert-safe-identifier.util.ts`. I read `scratchDatabase.service.ts` (line 52 is the only place `database` is assigned), `to-safe-name.util.ts`, `assert-safe-identifier.util.ts` and `quote-identifier.util.ts`. I also searched `packages/server/src` for every `useScratchDatabase(` call, and found only the two test files above, both with fixed names. None of those cases is in the tree.
