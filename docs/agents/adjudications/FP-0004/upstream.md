# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "cb1e0dceba85a1c9",
    "stable_finding_id": "sec1:dd433edf797e3bf0",
    "kind": "tainted-sink",
    "category": "sql-injection",
    "cwe": 89,
    "path": "packages/server/src/testing/scratchDatabase.service.ts",
    "line": 69,
    "col": 10,
    "evidence": "Non-literal SQL (server.query() called with a string concatenation or interpolated template). Candidate for verification: confirm the query uses parameterized bindings, not string building, for untrusted input.",
    "severity": "low",
    "trace": [
      {
        "path": "packages/server/src/testing/scratchDatabase.service.ts",
        "line": 69,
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
        "line": 69,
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
   79
```

## Why it is a false positive

### judge (claude-opus-5-5)

- **The sink:** in `packages/server/src/testing/scratchDatabase.service.ts`, line 69 runs ``server.query(`CREATE ROLE ${ownerRole} NOLOGIN NOSUPERUSER BYPASSRLS`)``. `ownerRole` is not raw input. Line 53 sets it to `toSafeName(owner)`.
- **The sanitizer:** `packages/server/src/tenancy/to-safe-name.util.ts` first calls `assertSafeIdentifier`. That function, in `packages/server/src/db/query-builder/assert-safe-identifier.util.ts`, throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. So quotes, spaces, semicolons and capital letters are all refused. It then wraps the name in double quotes with `quoteIdentifier` (`packages/server/src/db/query-builder/quote-identifier.util.ts`), which also doubles any embedded `"`. That is the correct way to escape a Postgres identifier. The other interpolated statements (lines 68, 83 and 84) go through the same `toSafeName` path.
- **Why string building is used:** Postgres cannot take a role or database name in `CREATE ROLE` or `CREATE DATABASE` as a `$1` bound parameter. Checking against an allowlist and then quoting is the fix the rule itself recommends ("validation, or safer APIs").
- **The inputs:** only two files call `useScratchDatabase`: `packages/server/src/audit/audit.integration.test.ts` and `packages/server/src/tenancy/tenancy.integration.test.ts`. Both pass fixed names such as `` `audit_owner_${SUFFIX}` `` and `` `tenancy_owner_${SUFFIX}` ``. `SUFFIX` is built only from `process.pid` and `Date.now()`, so it contains only digits and `_`.
- **Reachability:** the analyzer's own report says `reachable_from_untrusted_source: false` and `reachable_from_entry: false`, and its trace has only the sink and no source.

### judge (claude-sonnet-5-5)

- **Flagged code:** `packages/server/src/testing/scratchDatabase.service.ts:69` interpolates `ownerRole` into `CREATE ROLE ...`. Line 68 does the same with `database`. `CREATE ROLE` cannot take bind parameters, so identifier interpolation is the only way to write it.
- **Sanitization:** `ownerRole` is `toSafeName(owner)`. `toSafeName` in `tenancy/to-safe-name.util.ts` calls `assertSafeIdentifier`. That function throws unless the name matches `/^[a-z_][a-z0-9_]*$/`. It then calls `quoteIdentifier`, which wraps the name in double quotes and doubles any embedded quotes. A value that reaches the query is therefore a lowercase word, already quoted.
- **Source of the input:** the only callers are `audit.integration.test.ts:155` and `tenancy.integration.test.ts:154`. Both pass constants built from literals plus `SUFFIX`, which is `pid_Date.now()`. No request or user data reaches it.
- **Analyzer's own data:** `reachable_from_entry` and `reachable_from_untrusted_source` are both false. The rule text says these candidates do not prove attacker control or missing sanitization. The file is test-only scratch-database setup.

### adversary (claude-fable-5-2)

The flagged sink is `server.query(\`CREATE ROLE ${ownerRole} NOLOGIN NOSUPERUSER BYPASSRLS\`)`at`packages/server/src/testing/scratchDatabase.service.ts:69`. Postgres cannot bind an identifier in DDL as a `$1` parameter, so interpolation is the only form available here.

- **The interpolated value is validated and quoted.** `ownerRole` is `toSafeName(owner)` (line 53). `packages/server/src/tenancy/to-safe-name.util.ts` calls `assertSafeIdentifier`, which throws unless the string matches `/^[a-z_][a-z0-9_]*$/` (`packages/server/src/db/query-builder/assert-safe-identifier.util.ts`), and then `quoteIdentifier`, which wraps it in double quotes and doubles any embedded `"`. That regex is anchored with no `m` flag, so a string containing a newline, quote, semicolon, space or uppercase letter is rejected.
- **The guard is tested.** `packages/server/src/tenancy/to-safe-name.util.test.ts` asserts that `app"; DROP ROLE x; --`, `App`, `o'brien` and the empty string all throw `Unsafe identifier`.
- **The other statements in the file are covered the same way.** `database` (lines 68, 83) and `droppedRoles` (line 84) also go through `toSafeName`; `runAsRole` (lines 103, 106) uses bound parameters.
- **No untrusted input reaches it.** The only callers are `packages/server/src/audit/audit.integration.test.ts:155` and `packages/server/src/tenancy/tenancy.integration.test.ts:154`. Both pass module constants built from a literal prefix plus `SUFFIX`, which is `${process.pid}_${Date.now()}` (digits and an underscore).
- **The module is not shipped.** `packages/server/package.json` lists `"!src/testing"` under `files` and has no `exports` entry for it; the file imports `vite-plus/test` and only does work inside `beforeAll`/`afterAll`.
- **The analyzer itself found no path.** The case file reports `reachable_from_entry: false`, `reachable_from_untrusted_source: false`, a sink-only trace and severity low.
