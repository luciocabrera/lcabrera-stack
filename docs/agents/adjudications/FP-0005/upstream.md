# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "a20525f46d8512a5",
    "stable_finding_id": "sec1:76406211f76cbe73",
    "kind": "tainted-sink",
    "category": "sql-injection",
    "cwe": 89,
    "path": "packages/server/src/testing/scratchDatabase.service.ts",
    "line": 83,
    "col": 10,
    "evidence": "Non-literal SQL (server.query() called with a string concatenation or interpolated template). Candidate for verification: confirm the query uses parameterized bindings, not string building, for untrusted input.",
    "severity": "low",
    "trace": [
      {
        "path": "packages/server/src/testing/scratchDatabase.service.ts",
        "line": 83,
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
        "line": 83,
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
   73      for (const [variable, value] of Object.entries(scratchEnv)) {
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
```

## Why it is a false positive

### judge (claude-opus-5-5)

The query at line 83 of `packages/server/src/testing/scratchDatabase.service.ts` is ``server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)``. The only value put into the string is `database`, built on line 52 as `toSafeName(name)`. `toSafeName` in `packages/server/src/tenancy/to-safe-name.util.ts` does two things:

- It calls `assertSafeIdentifier` (`packages/server/src/db/query-builder/assert-safe-identifier.util.ts`), which throws unless the name fully matches `/^[a-z_][a-z0-9_]*$/`. That rules out quotes, spaces, semicolons and every other character that could change the statement.
- It then double-quotes the name with `quoteIdentifier` (`packages/server/src/db/query-builder/quote-identifier.util.ts`).

Postgres won't accept a bound parameter in place of a database name in `DROP DATABASE`, so the analyzer's suggested fix, parameterized bindings, isn't possible here. Strict allowlist checking plus quoting is the right defence for an identifier, and this code already does it. There are only two callers:

- `packages/server/src/audit/audit.integration.test.ts:155`
- `packages/server/src/tenancy/tenancy.integration.test.ts:154`

Both pass fixed names (`server_audit_1822_${SUFFIX}` and `server_tenancy_1821_${SUFFIX}`). `SUFFIX` is the process id and `Date.now()` joined by `_`, so the names contain only digits and underscores after the fixed prefix. The analyzer's own reachability data says the same: `reachable_from_entry: false` and `reachable_from_untrusted_source: false`. The trace has only the sink and no source. This is test-only setup code.

### judge (claude-sonnet-5-5)

- The flagged line is `packages/server/src/testing/scratchDatabase.service.ts:83`. It runs `DROP DATABASE IF EXISTS ${database} WITH (FORCE)` through `server.query`.
- `database` is set at line 52 as `toSafeName(name)`. `droppedRoles`, used on line 84, is built from `toSafeName` as well.
- `toSafeName` (`tenancy/to-safe-name.util.ts`) first calls `assertSafeIdentifier`. That function throws unless the input matches `/^[a-z_][a-z0-9_]*$/`. It then calls `quoteIdentifier`, which wraps the name in double quotes and doubles any embedded quotes.
- So the interpolated value is validated and quoted. It can't carry SQL, and a bad name makes the call throw. Postgres has no bind parameters for DDL identifiers, so this validate-and-quote step is the correct way to build such a statement.
- The only callers are `audit.integration.test.ts` and `tenancy.integration.test.ts`. Both pass constants built from a literal prefix plus `process.pid` and `Date.now()` (`SUFFIX`).
- The function lives in test-support code. The case's reachability data says `reachable_from_entry` and `reachable_from_untrusted_source` are both false.

### adversary (claude-fable-5-2)

The flagged line is `packages/server/src/testing/scratchDatabase.service.ts:83`, ``server.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`)``. The only interpolated value is `database`, assigned once at line 52 as `toSafeName(name)` and never reassigned. `packages/server/src/tenancy/to-safe-name.util.ts` first calls `assertSafeIdentifier`, which throws unless the string matches `/^[a-z_][a-z0-9_]*$/` (`packages/server/src/db/query-builder/assert-safe-identifier.util.ts`), then `quoteIdentifier`, which wraps it in double quotes and doubles any `"` (`packages/server/src/db/query-builder/quote-identifier.util.ts`). `toSafeName` runs in the body of `useScratchDatabase`, so an unsafe name throws before the `beforeAll`/`afterAll` hooks are even registered. A database name cannot be sent as a bind parameter in a `DROP DATABASE` statement, so validate-and-quote is the available safe form. The analyzer's own report agrees on reach: `reachable_from_entry: false`, `reachable_from_untrusted_source: false`, a sink-only trace and severity low.
