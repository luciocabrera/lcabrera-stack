FALSE_POSITIVE

Evidence:

- **Flagged code:** Line 84 of `packages/server/src/testing/scratchDatabase.service.ts` runs `DROP ROLE IF EXISTS ${droppedRoles.join(', ')}` in the `afterAll` hook of a test helper.
- **Where the names come from:** `droppedRoles` is built at line 54 as `[...roles, owner].map((role) => toSafeName(role))`.
- **What `toSafeName` does:** In `packages/server/src/tenancy/to-safe-name.util.ts` it calls `assertSafeIdentifier`, then `quoteIdentifier`.
  - `assertSafeIdentifier` (`db/query-builder/assert-safe-identifier.util.ts`) throws unless the name matches `/^[a-z_][a-z0-9_]*$/`.
  - `quoteIdentifier` wraps the name in double quotes and doubles any embedded quotes.
- **Why this is correct:** Postgres can't bind identifiers as `$n` parameters. Validating and quoting is the right way to interpolate them, and it is what this code does.
- **Where the inputs come from:** The only callers are `audit.integration.test.ts` and `tenancy.integration.test.ts`. Their role names are constants of the form `audit_owner_${SUFFIX}` and `tenancy_app_${SUFFIX}`. `SUFFIX` is built from `process.pid` and `Date.now()`.
- **Analyzer's own report:** It says `reachable_from_entry` and `reachable_from_untrusted_source` are both false, and that no client/server or module boundary is crossed. The file is test-only and runs against a scratch database.

Check: The rule would be real if some caller passed an attacker-controlled or unvalidated role name that reached line 84 without passing through `toSafeName`. I searched for `useScratchDatabase` across the tree. Only `audit.integration.test.ts` and `tenancy.integration.test.ts` call it; the other hits are the definition, `INVENTORY.md` and the case file. I also read the `SCRATCH`, `OWNER` and `APP` constants in `packages/server/src`. They are fixed literals plus a numeric suffix, and no unsanitized path exists. `judgeBackfill.integration.test.ts` matched the filename search only, and has no `useScratchDatabase` call.
