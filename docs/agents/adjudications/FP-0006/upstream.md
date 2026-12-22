# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "e2946e0c84fdca36",
    "stable_finding_id": "sec1:75bc757fbc81a2cb",
    "kind": "tainted-sink",
    "category": "sql-injection",
    "cwe": 89,
    "path": "packages/server/src/testing/scratchDatabase.service.ts",
    "line": 84,
    "col": 10,
    "evidence": "Non-literal SQL (server.query() called with a string concatenation or interpolated template). Candidate for verification: confirm the query uses parameterized bindings, not string building, for untrusted input.",
    "severity": "low",
    "trace": [
      {
        "path": "packages/server/src/testing/scratchDatabase.service.ts",
        "line": 84,
        "col": 10,
        "role": "sink"
      }
    ],
    "actions": [
      {
        "type": "suppress-file",
        "auto_fixable": false,
        "description": "Suppress with a file-level comment at the top of the file",
        "comment": "// fallow-ignore-file security-sink"
      }
    ],
    "reachability": {
      "reachable_from_entry": false,
      "reachable_from_untrusted_source": false,
      "blast_radius": 2,
      "crosses_boundary": false
    },
    "candidate": {
      "sink": {
        "path": "packages/server/src/testing/scratchDatabase.service.ts",
        "line": 84,
        "col": 10,
        "category": "sql-injection",
        "cwe": 89,
        "callee": "server.query"
      },
      "boundary": {
        "client_server": false,
        "cross_module": false
      }
    }
  }
]
```

## The code

```
   74        vi.stubEnv(variable, value);
   75      }
   76
   77      await getPool().query(migration());
   78    });
   79
   80    afterAll(async () => {
   81      await closePool();
   82      vi.unstubAllEnvs();
   83      await server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
   84      await server.query(`DROP ROLE IF EXISTS ${droppedRoles.join(', ')}`);
   85
   86      await server.end();
   87    });
   88  };
   89
   90  type RunAsRoleArgs<TResult> = {
   91    readonly role: string;
   92    readonly run: (tx: TransactionClient) => Promise<TResult>;
   93    readonly settings?: Readonly<Record<string, string>>;
   94  };
```

## Why it is a false positive

### judge (claude-opus-5-5)

- **The flagged line:** line 84 of `packages/server/src/testing/scratchDatabase.service.ts` runs `server.query(\`DROP ROLE IF EXISTS ${droppedRoles.join(', ')}\`)`. Postgres cannot take a role name as a bound parameter, so the template string itself is not the bug. What matters is whether anything unchecked can reach it.
- **Where the values come from:** `droppedRoles` is a local constant built on line 54 as `[...roles, owner].map((role) => toSafeName(role))`. Nothing else writes to it, so every element goes through `toSafeName` before line 84 sees it.
- **What `toSafeName` does** (`packages/server/src/tenancy/to-safe-name.util.ts`): it first calls `assertSafeIdentifier`, which throws unless the name matches `/^[a-z_][a-z0-9_]*$/` (`db/query-builder/assert-safe-identifier.util.ts`). It then wraps the name in double quotes and doubles any quote inside it (`db/query-builder/quote-identifier.util.ts`). A name that passes contains no quote, semicolon, space or comma, so it cannot break out of its identifier.
- **The join:** the `', '` separator is a constant in the code. The query can only ever be a comma-separated list of checked, quoted identifiers.
- **Tests:** `to-safe-name.util.test.ts` shows `'app"; DROP ROLE x; --'`, `"o'brien"`, `'App'` and the empty string all being rejected with "Unsafe identifier".
- **Callers:** the only two are `audit/audit.integration.test.ts:155` and `tenancy/tenancy.integration.test.ts:154`. Both pass names built in the test file from fixed text plus `SUFFIX`, which is the process id and a timestamp.
- **The analyzer's own trace:** it has only a sink step and no source, and reports `reachable_from_untrusted_source: false` and `reachable_from_entry: false`. This is test-only code.

### judge (claude-sonnet-5-5)

- **Flagged code:** Line 84 of `packages/server/src/testing/scratchDatabase.service.ts` runs `DROP ROLE IF EXISTS ${droppedRoles.join(', ')}` in the `afterAll` hook of a test helper.
- **Where the names come from:** `droppedRoles` is built at line 54 as `[...roles, owner].map((role) => toSafeName(role))`.
- **What `toSafeName` does:** In `packages/server/src/tenancy/to-safe-name.util.ts` it calls `assertSafeIdentifier`, then `quoteIdentifier`.
  - `assertSafeIdentifier` (`db/query-builder/assert-safe-identifier.util.ts`) throws unless the name matches `/^[a-z_][a-z0-9_]*$/`.
  - `quoteIdentifier` wraps the name in double quotes and doubles any embedded quotes.
- **Why this is correct:** Postgres can't bind identifiers as `$n` parameters. Validating and quoting is the right way to interpolate them, and it is what this code does.
- **Where the inputs come from:** The only callers are `audit.integration.test.ts` and `tenancy.integration.test.ts`. Their role names are constants of the form `audit_owner_${SUFFIX}` and `tenancy_app_${SUFFIX}`. `SUFFIX` is built from `process.pid` and `Date.now()`.
- **Analyzer's own report:** It says `reachable_from_entry` and `reachable_from_untrusted_source` are both false, and that no client/server or module boundary is crossed. The file is test-only and runs against a scratch database.

### adversary (claude-fable-5-2)

The flagged line 84 of `packages/server/src/testing/scratchDatabase.service.ts` interpolates `droppedRoles.join(', ')` into `DROP ROLE IF EXISTS`. Every element of `droppedRoles` comes from line 54, `[...roles, owner].map((role) => toSafeName(role))`, and nothing else is interpolated into that statement.

- **The guard:** `toSafeName` (`packages/server/src/tenancy/to-safe-name.util.ts`) calls `assertSafeIdentifier` and then `quoteIdentifier`. `assertSafeIdentifier` (`packages/server/src/db/query-builder/assert-safe-identifier.util.ts`) throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. `quoteIdentifier` then wraps the name in double quotes and doubles any embedded quote.
- **When it runs:** the guard runs synchronously in the body of `useScratchDatabase`, before `beforeAll` is registered, so an unsafe name throws before any query is sent.
- **The callers:** there are only two, `packages/server/src/audit/audit.integration.test.ts:155` and `packages/server/src/tenancy/tenancy.integration.test.ts:154`. Both pass module constants of the form `audit_owner_${SUFFIX}` / `tenancy_app_${SUFFIX}`, where `SUFFIX` is `${process.pid}_${Date.now()}` — digits and an underscore only.
- **The analyzer's own view:** the case file reports `reachable_from_entry: false`, `reachable_from_untrusted_source: false`, no source in the trace, and severity low. It describes the finding as an unverified syntactic candidate.
- **Why not bind parameters:** PostgreSQL does not accept bind parameters for identifiers in `DROP ROLE`, so allowlist-then-quote is the available correct form.
