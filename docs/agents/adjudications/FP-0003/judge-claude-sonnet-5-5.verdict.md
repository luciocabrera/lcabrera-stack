FALSE_POSITIVE

Evidence:

- The flagged line is `server.query(\`CREATE DATABASE ${database}\`)`at`packages/server/src/testing/scratchDatabase.service.ts:68`. `database`is`toSafeName(name)`, set at line 52.
- `toSafeName` is in `packages/server/src/tenancy/to-safe-name.util.ts`. It calls `assertSafeIdentifier`, which throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. It then calls `quoteIdentifier`, which wraps the name in double quotes and doubles any embedded quotes. So the interpolated value is a validated, quoted identifier. It cannot carry SQL.
- Postgres can't bind identifiers as `$1` parameters in DDL. Validating and quoting the identifier is the correct defence here.
- The file is test-only infrastructure, and the analyzer's own reachability data says `reachable_from_entry: false` and `reachable_from_untrusted_source: false`.
- The only callers are `audit.integration.test.ts` and `tenancy.integration.test.ts`. They pass constants built from `process.pid` and `Date.now()`, such as `server_audit_1822_${SUFFIX}`.
- The report says it is an unverified candidate, and its own trace has only the sink and no source.

Check: The rule would be real if an attacker-controlled string reached `name` or `owner` without going through `toSafeName`, or if `toSafeName` allowed characters that break out of the quoting. I searched for callers of `useScratchDatabase` across `packages/` by grep. The only ones are `packages/server/src/audit/audit.integration.test.ts:155` and `packages/server/src/tenancy/tenancy.integration.test.ts:154`, both with literal-derived names. I also read `packages/server/src/db/query-builder/assert-safe-identifier.util.ts` and `quote-identifier.util.ts`. The allowed pattern excludes quotes, and any quote would be doubled anyway. Neither path is there.
