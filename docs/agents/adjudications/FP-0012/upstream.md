# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "0a3ffe1814d1bbd5",
    "stable_finding_id": "sec1:f4f7cec81b1fcab0",
    "kind": "tainted-sink",
    "category": "react-router-open-redirect",
    "cwe": 601,
    "path": "packages/ui/src/utils/permissions/requirePermission.util.ts",
    "line": 16,
    "col": 10,
    "evidence": "Non-literal target passed to React Router redirect(). Candidate for verification: confirm the redirect target is a relative path or allowlisted host, not attacker-controlled.",
    "severity": "low",
    "trace": [
      {
        "path": "packages/ui/src/utils/permissions/requirePermission.util.ts",
        "line": 16,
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
      "reachable_from_entry": true,
      "reachable_from_untrusted_source": false,
      "blast_radius": 8,
      "crosses_boundary": false
    },
    "candidate": {
      "sink": {
        "path": "packages/ui/src/utils/permissions/requirePermission.util.ts",
        "line": 16,
        "col": 10,
        "category": "react-router-open-redirect",
        "cwe": 601,
        "callee": "redirect",
        "url_shape": "dynamic-origin"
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
    6
    7  type RequirePermissionArgs = {
    8    readonly context: Readonly<RouterContextProvider>;
    9    readonly key: string;
   10  };
   11
   12  export const requirePermission = ({ context, key }: RequirePermissionArgs) => {
   13    const access = context.get(permissionsContext);
   14
   15    if (access.session === 'none') {
   16      throw redirect(access.loginPath);
   17    }
   18
   19    if (access.session === 'scoped' || !access.permissions.has(key)) {
   20      throw new Response(undefined, { status: 403 });
   21    }
   22
   23    return access.permissions;
   24  };
   25
```

## Why it is a false positive

### judge (claude-sonnet-5-5)

- The flagged line is `throw redirect(access.loginPath)` at `requirePermission.util.ts:16`. The analyzer calls it a non-literal redirect target. Its own `reachability` block says `reachable_from_untrusted_source: false`.
- `loginPath` is not request-derived. In `packages/ui/src/entry/createPermissionsMiddleware.util.ts`, it is a factory option fixed at app startup. The same value is copied into `permissionsContext` on every branch (lines 51, 54 and 60).
- The factory calls `parseCurrentPath(loginPath)` at lines 38–42. It throws at creation if the value is not a path on this site, so an absolute or off-site URL cannot be configured. `createPermissionsMiddleware.util.test.ts:89-98` tests that throw, and line 103 covers a path with a query.
- The docs match the code. ADR-191, `packages/ui/README.md` (around line 1924) and `INVENTORY.md` all say `loginPath` must be a path on this site.
- Within `packages/ui`, `permissionsContext` is set only by that middleware (the Grep for it found no other `context.set`). The other `set` calls are in tests.

### judge (claude-fable-5-2)

The flagged line is `throw redirect(access.loginPath)` in `packages/ui/src/utils/permissions/requirePermission.util.ts:16`, where `access` comes from `context.get(permissionsContext)`. The rule (CWE-601, open redirect) protects against a redirect target an attacker can steer to another origin. This code cannot do that, for three reasons:

- **One production writer.** The only non-test code that sets `permissionsContext` is `packages/ui/src/entry/createPermissionsMiddleware.util.ts` (lines 51, 53, 59). All three branches write the same `loginPath`, a factory argument captured in a closure when the middleware is created. The request, session, `findSession` and `loadPermissions` results never touch it.
- **Validated before any request.** Line 38 of that file throws at creation unless `parseCurrentPath(loginPath)` accepts the value. `packages/ui/src/routing/actions/parseCurrentPath.util.ts` requires a leading single `/`, no `\`, printable ASCII only (so no space, tab or newline), and a normalised pathname that does not start with `//`. That leaves only same-origin paths.
- **Tests pin the rejection.** `packages/ui/src/entry/createPermissionsMiddleware.util.test.ts:81-101` asserts a throw for `sign-in`, `https://example.test/sign-in`, `//example.test/sign-in`, `/\example.test/sign-in`, `/.//example.test/sign-in` and `/sign in`. Line 136 asserts the resulting `Location` is the configured `/sign-in`.

The analyzer's own report agrees: `reachable_from_untrusted_source: false`, a sink-only trace, and a `dynamic-origin` shape flag that fires on any non-literal argument. `packages/ui/README.md:1924-1929` and ADR-191 document the same contract.

### adversary (claude-haiku-5-5)

- The flagged line is `throw redirect(access.loginPath);` in `packages/ui/src/utils/permissions/requirePermission.util.ts:16`. The target is `access.loginPath`, which is not request-derived.
- `loginPath` is written in one place only: `packages/ui/src/entry/createPermissionsMiddleware.util.ts`. It is a closed-over constant from the factory's arguments (lines 36, 51, 54, 60). The only `context.set(permissionsContext, …)` calls in the tree are in that file. Nothing reads `loginPath` from the request, the URL or the session.
- `createPermissionsMiddleware` checks the value at creation (lines 38–42) with `parseCurrentPath`, and throws if it is not a path on this site.
- `parseCurrentPath` (`packages/ui/src/routing/actions/parseCurrentPath.util.ts`) rejects every form that would leave the site. It requires a leading `/` that is not `//`, no backslash, and printable ASCII only, so tabs and newlines are refused. It also rejects any parsed pathname that starts with `//`, which catches `/.//host` and `/a/..//host`.
- The test `createPermissionsMiddleware.util.test.ts:81–101` covers the bypass forms: `//example.test`, `/\example.test`, `/.//example.test`, `https://…`, `sign-in` and `/sign in`. Each one throws at creation.
- The ADR (`ADR-191`, lines 37–40 and 55–57) states the same contract: `loginPath` is an app-set path on this site, and a scoped or missing session goes to it.
- Every `createPermissionsMiddleware(` and `requirePermission(` call in the non-doc tree is either a test or the README example, and the README's `loginPath` is the literal `'/login'`.
