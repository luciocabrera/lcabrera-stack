# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "a27ab9d7c0f96fb4",
    "stable_finding_id": "sec1:adcedb8c738507cd",
    "kind": "tainted-sink",
    "category": "sql-injection",
    "cwe": 89,
    "path": "packages/server/src/testing/scratchDatabase.service.ts",
    "line": 68,
    "col": 10,
    "evidence": "Non-literal SQL (server.query() called with a string concatenation or interpolated template). Candidate for verification: confirm the query uses parameterized bindings, not string building, for untrusted input.",
    "severity": "low",
    "trace": [
      {
        "path": "packages/server/src/testing/scratchDatabase.service.ts",
        "line": 68,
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
        "line": 68,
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
   58      const scratchEnv = {
   59        DB_HOST: url.hostname,
   60        DB_NAME: name,
   61        DB_PASSWORD: decodeURIComponent(url.password) || 'unused',
   62        DB_POOL_MAX: '1',
   63        DB_PORT: url.port || '5432',
   64        DB_USER: decodeURIComponent(url.username),
   65      };
   66
   67      await server.connect();
   68      await server.query(`CREATE DATABASE ${database}`);
   69      await server.query(
   70        `CREATE ROLE ${ownerRole} NOLOGIN NOSUPERUSER BYPASSRLS`,
   71      );
   72
   73      for (const [variable, value] of Object.entries(scratchEnv)) {
   74        vi.stubEnv(variable, value);
   75      }
   76
   77      await getPool().query(migration());
   78    });
```

## Why it is a false positive

### judge (claude-opus-5-5)

I read the case file and `packages/server/src/testing/scratchDatabase.service.ts`. At line 68, `${database}` is `toSafeName(name)`, worked out at line 52. `packages/server/src/tenancy/to-safe-name.util.ts` passes the name to `assertSafeIdentifier` and then to `quoteIdentifier`. `packages/server/src/db/query-builder/assert-safe-identifier.util.ts` throws on anything that does not match `/^[a-z_][a-z0-9_]*$/`, so no quote, semicolon, space or comment marker gets past it. `packages/server/src/db/query-builder/quote-identifier.util.ts` then wraps the name in double quotes and doubles any embedded ones. Postgres cannot take a bound parameter for the database name in `CREATE DATABASE`, so a checked and quoted identifier is the right way to write this. The analyzer did not find an input source either: its reachability says `reachable_from_untrusted_source: false` and `reachable_from_entry: false`, and its trace contains only the sink. The only callers are the two test suites. They pass names built from string literals and `SUFFIX`, which is the process ID and `Date.now()` from line 21 of the same file.

### judge (claude-sonnet-5-5)

- The flagged line is `server.query(\`CREATE DATABASE ${database}\`)`at`packages/server/src/testing/scratchDatabase.service.ts:68`. `database`is`toSafeName(name)`, set at line 52.
- `toSafeName` is in `packages/server/src/tenancy/to-safe-name.util.ts`. It calls `assertSafeIdentifier`, which throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. It then calls `quoteIdentifier`, which wraps the name in double quotes and doubles any embedded quotes. So the interpolated value is a validated, quoted identifier. It cannot carry SQL.
- Postgres can't bind identifiers as `$1` parameters in DDL. Validating and quoting the identifier is the correct defence here.
- The file is test-only infrastructure, and the analyzer's own reachability data says `reachable_from_entry: false` and `reachable_from_untrusted_source: false`.
- The only callers are `audit.integration.test.ts` and `tenancy.integration.test.ts`. They pass constants built from `process.pid` and `Date.now()`, such as `server_audit_1822_${SUFFIX}`.
- The report says it is an unverified candidate, and its own trace has only the sink and no source.

### adversary (claude-fable-5-2)

The interpolated value at `packages/server/src/testing/scratchDatabase.service.ts:68` cannot carry SQL, and no untrusted input reaches it.

- **The sink:** line 68 runs `CREATE DATABASE ${database}`, where `database` is `toSafeName(name)` (line 52). Nothing else is interpolated.
- **The sanitiser:** `packages/server/src/tenancy/to-safe-name.util.ts` calls `assertSafeIdentifier`, then `quoteIdentifier`. `packages/server/src/db/query-builder/assert-safe-identifier.util.ts` throws unless the whole string matches `/^[a-z_][a-z0-9_]*$/`. `packages/server/src/db/query-builder/quote-identifier.util.ts` then wraps it in double quotes and doubles any `"`.
- **The sanitiser's tests:** `packages/server/src/tenancy/to-safe-name.util.test.ts` pins the refusal of `app"; DROP ROLE x; --`, `App`, `o'brien` and the empty string.
- **Parameterisation is not available:** `CREATE DATABASE` is a utility statement that takes no bind parameters for the database name, so allow-list plus quoting is the correct form.
- **The callers:** only `packages/server/src/audit/audit.integration.test.ts:155` and `packages/server/src/tenancy/tenancy.integration.test.ts:154` call `useScratchDatabase`. Both pass a string literal joined to `SUFFIX`, which is `process.pid` and `Date.now()` (digits and an underscore).
- **Reachability:** the module is a test helper. The only non-test reference under `packages/server` is its listing in `packages/server/src/INVENTORY.md`, and the analyzer itself reports `reachable_from_entry: false` and `reachable_from_untrusted_source: false`.
