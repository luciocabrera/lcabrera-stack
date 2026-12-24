# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "dfe5d15c2d1dfe94",
    "stable_finding_id": "sec1:fe72b0095e2b6a55",
    "kind": "tainted-sink",
    "category": "react-router-open-redirect",
    "cwe": 601,
    "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
    "line": 72,
    "col": 9,
    "evidence": "Non-literal target passed to React Router redirect(). Candidate for verification: confirm the redirect target is a relative path or allowlisted host, not attacker-controlled.",
    "severity": "medium",
    "trace": [
      {
        "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
        "line": 72,
        "col": 9,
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
      "reachable_from_untrusted_source": true,
      "taint_confidence": "module-level",
      "untrusted_source_hop_count": 0,
      "untrusted_source_trace": [
        {
          "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
          "line": 1,
          "col": 0,
          "role": "module-source"
        },
        {
          "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
          "line": 72,
          "col": 9,
          "role": "sink"
        }
      ],
      "blast_radius": 4,
      "crosses_boundary": false
    },
    "candidate": {
      "sink": {
        "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
        "line": 72,
        "col": 9,
        "category": "react-router-open-redirect",
        "cwe": 601,
        "callee": "redirect",
        "url_shape": "dynamic-origin"
      },
      "boundary": {
        "client_server": false,
        "cross_module": false
      }
    },
    "taint_flow": {
      "source": {
        "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
        "line": 1,
        "col": 0
      },
      "sink": {
        "path": "packages/ui/src/routing/actions/persist-cookie.action.ts",
        "line": 72,
        "col": 9
      },
      "path": {
        "intra_module": true,
        "cross_module_hops": 0
      }
    }
  }
]
```

## The code

```
   62        key: searchParamKey,
   63        value: searchParamValue,
   64      })),
   65    });
   66
   67    if (!changed) {
   68      return new Response(undefined, { headers, status: 204 });
   69    }
   70
   71    url.search = searchParams.toString();
   72    return redirect(`${url.pathname}${url.search}`, { headers });
   73  };
   74
```

## Why it is a false positive

### judge (claude-sonnet-5-5)

- The sink is `redirect(`${url.pathname}${url.search}`)` at line 72 of `persist-cookie.action.ts`. The target is not attacker-controlled as a host.
- `url` comes from `parseCurrentPath(currentUrl)`. That function accepts only strings that start with `/`, don't start with `//`, contain no backslash, and are entirely printable ASCII. That excludes tabs, newlines and spaces.
- It then builds `new URL(currentUrl, 'http://path.invalid')`. After that normalization it rejects any `pathname` that starts with `//`. This closes the `/.//evil.com` case, because dot-segment removal would otherwise leave `//evil.com` as the pathname.
- The redirect string is only `pathname + search`. The pathname always starts with a single `/`, so it is a same-origin relative path. The search string is serialized by `URLSearchParams` and can't change the host.
- The action also calls `isSameOriginRequest` first. It refuses requests whose `Sec-Fetch-Site` header isn't `same-origin`. Without that header it falls back to an Origin-versus-Host check.
- The analyzer's own explanation says its candidates "do not prove attacker control, missing sanitization, or exploitability". Its taint confidence is only "module-level", and its trace is just the module top, with no real data-flow path.

### judge (claude-fable-5-2)

The rule (`react-router-open-redirect`, CWE-601) asks to confirm the `redirect()` target is a relative path or allowlisted host. I read `packages/ui/src/routing/actions/persist-cookie.action.ts`, its helpers and its tests; nothing was run, so this rests on reading the code and the test expectations.

- **Source is attacker-influenced.** `currentUrl` comes straight from the posted form data (line 28), so the analyzer is right that the target is non-literal and request-derived.
- **The only path to line 72 goes through `parseCurrentPath`.** In `parseCurrentPath.util.ts` the input must start with `/`, must not start with `//`, must contain no `\`, and must be printable ASCII only (`/^[!-~]+$/`, so no space, tab, CR/LF or non-ASCII). It is then parsed against the fixed base `http://path.invalid`, and rejected if the normalised `pathname` starts with `//`. On any rejection the action returns 400 before reaching the sink (lines 45–49).
- **The sink never emits an origin.** Line 72 builds the target from `url.pathname` and `url.search` only; scheme and host of the parsed URL are discarded. `pathname` always starts with exactly one `/`. The query is re-serialised by `URLSearchParams.toString()` in `applySearchParamUpdates.util.ts`, which percent-encodes, and it sits after `?`, so it cannot change the authority.
- **Tests cover the bypass shapes.** `persist-cookie.action.test.ts` lines 272–299 expect 400 and no `Location` for `https://evil.example/`, `//evil.example`, `/\evil.example`, `\\evil.example`, `/.//evil.example/`, `/..//evil.example`, `/a/..//evil.example`, `javascript:alert(1)`, tab, newline, space and non-ASCII inputs. Lines 301–320 expect accepted inputs to yield relative locations only, including `/%2F%2Fevil.example` staying percent-encoded.
- **Same-origin gate.** `isSameOriginRequest.util.ts` returns 403 for cross-site posts before any of this runs.
- **No other route in.** The two consumers, `apps/showcase/src/routes/api/persist-cookie/root.ts` and `packages/devkit/assets/workspace/apps/web/src/routes/api/persist-cookie/root.ts`, are bare re-exports of `action` with no wrapper that alters the target.

### adversary (claude-haiku-5-5)

- `case.json` flags line 72, `redirect(\`${url.pathname}${url.search}\`, { headers })`, as CWE-601 open redirect. The analyzer's own trace is intra-module: the "source" is the module header at line 1 with `hop_count: 0`, and it reports `taint_confidence: module-level`. Its explanation calls the finding an unverified candidate.
- `persist-cookie.action.ts` takes `currentUrl` from `formData`. It passes through `isSameOriginRequest`, then `parseCurrentPath`, and only then reaches the sink. The redirect is built from `url.pathname` and `url.search` of a URL parsed against a dummy base, so the `Location` value is never an absolute URL.
- `parseCurrentPath.util.ts` accepts only input that starts with a single `/`, does not start with `//`, contains no `\`, and is printable ASCII with no whitespace or control characters. It also rejects any parsed `pathname` that starts with `//`. So the redirect target always begins with exactly one `/` and no host or scheme. A browser cannot treat that as an off-site location, and `://`, `\`, tab and newline bypasses are all excluded.
- `parseCurrentPath.util.test.ts` covers the bypass shapes: `https://evil.example/`, `//evil.example`, `/\evil.example`, `/.//evil.example`, `/..//evil.example`, `javascript:`, and tab or space inside the path.
- `.changeset/ui-persist-cookie-guard.md` describes this exact change: `currentUrl` must be a path, and the `Location` is now that relative path where it used to be an absolute URL built from `request.url`. The sink is the one the changeset set out to make safe.
