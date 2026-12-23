# Draft: fallow reports security-sink on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "finding_id": "dcc75f50d420d4b2",
    "stable_finding_id": "sec1:9654f8a3abed46cd",
    "kind": "tainted-sink",
    "category": "react-router-open-redirect",
    "cwe": 601,
    "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
    "line": 45,
    "col": 11,
    "evidence": "Non-literal target passed to React Router redirect(). Candidate for verification: confirm the redirect target is a relative path or allowlisted host, not attacker-controlled.",
    "severity": "medium",
    "trace": [
      {
        "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
        "line": 45,
        "col": 11,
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
          "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
          "line": 1,
          "col": 0,
          "role": "module-source"
        },
        {
          "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
          "line": 45,
          "col": 11,
          "role": "sink"
        }
      ],
      "blast_radius": 7,
      "crosses_boundary": false
    },
    "candidate": {
      "sink": {
        "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
        "line": 45,
        "col": 11,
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
        "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
        "line": 1,
        "col": 0
      },
      "sink": {
        "path": "packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts",
        "line": 45,
        "col": 11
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
   35          appId,
   36          cookieHeader: request.headers.get('Cookie') ?? undefined,
   37          languages,
   38        }) ??
   39        getPreferredLanguage({
   40          acceptLanguage: request.headers.get('Accept-Language'),
   41          languages,
   42        }) ??
   43        defaultLanguage;
   44
   45      return redirect(`/${language}`, {
   46        headers: {
   47          'Cache-Control': 'no-store',
   48          Vary: 'Accept-Language, Cookie',
   49        },
   50      });
   51    };
   52  };
   53
```

## Why it is a false positive

### judge (claude-sonnet-5-5)

- **Sink:** `createLanguageRedirectLoader.util.ts:45` calls `redirect(\`/${language}\`)`. The target always starts with a literal `/`followed by`language`.
- **Source of `language`:** it comes from one of three places.
  - `getLanguageFromCookie` returns `languages.find((l) => l === saved)`. The result is an element of the configured list, or `undefined`.
  - `getPreferredLanguage` looks up the parsed Accept-Language tags with `languages.find(...)`. It also returns only configured elements, or `undefined`.
  - Otherwise `language` is `defaultLanguage`, which is configuration.
- **Configured values:** `assertLanguageTags([...languages, defaultLanguage])` runs when the loader is created. It throws unless every tag matches `[a-z]{2,8}(-[a-z0-9]{1,8})*`. A configured value therefore cannot contain `/`, `\`, `:` or `.`, so `//evil.com` cannot be built.
- **Analyzer trace:** it is module-level only, with the source at line 1 (the file start), so it shows no real flow of attacker data to the sink. The request cookie and header are never interpolated into the target. They are only compared against the allowlist.

### judge (claude-fable-5-2)

The redirect target at `packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts:45` is `/${language}`, and `language` can only be an element of the configured `paths.languages` or `paths.defaultLanguage`; no request text ever reaches it.

- **Cookie branch:** `packages/ui/src/utils/language/getLanguageFromCookie.util.ts:21` returns `languages.find((language) => language === saved)`, which is the configured array element or `undefined`, never the cookie value.
- **Accept-Language branch:** `packages/utils/src/language/get-preferred-language.util.ts:16-23` likewise returns `languages.find(...)`, so the header only selects among configured entries.
- **Configured values are validated:** line 30 of the flagged file runs `assertLanguageTags([...languages, defaultLanguage])` when the loader is built, before any request is served. `packages/utils/src/language/assert-language-tags.util.ts` requires every hyphen-separated part to match `^[a-z]{2,8}$` (first) or `^[\da-z]{1,8}$` (rest). That excludes `/`, `\`, `.`, `%`, `:`, whitespace and the empty string, so the target is always a single same-origin path segment and cannot become `//host`, `/\host` or an absolute URL.
- **Tests cover the bypass shapes:** `packages/utils/src/language/assert-language-tags.util.test.ts` rejects `\evil.example`, `/evil.example`, `es/mx`, `..`, `%2F` and the empty string. `packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.test.ts:90-115` shows a hand-built `PagePaths` with `/evil.example` or `\evil.example` makes the factory throw, and lines 41-45 show an unlisted cookie value (`fr`) falls through to a configured language.
- **Analyzer confidence:** the case file reports taint only at `"taint_confidence": "module-level"` with a sink-only trace; it shows no data-flow path from the request to the argument.

### adversary (claude-opus-5-5)

The redirect target is `` `/${language}` ``, set at `packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts:45`. `language` can only come from three places, and each one is an entry of the app's own configured `paths.languages` or `paths.defaultLanguage`. None of them passes request data through.

- **Cookie:** `getLanguageFromCookie` (`packages/ui/src/utils/language/getLanguageFromCookie.util.ts`) reads the cookie value into `saved` and returns `languages.find((language) => language === saved)`. That is the configured string, never the cookie text.
- **Accept-Language:** `getPreferredLanguage` (`packages/utils/src/language/get-preferred-language.util.ts`) returns `languages.find(...)`, either a direct match or a primary-subtag match. Again this is a configured entry, never the header tag.
- **Fallback:** the configured `defaultLanguage`.

When the loader is created, `assertLanguageTags([...languages, defaultLanguage])` (`packages/utils/src/language/assert-language-tags.util.ts`) throws unless every hyphen-separated part matches `^[a-z]{2,8}$` (first part) or `^[\da-z]{1,8}$` (later parts). So every possible value is only letters, digits and hyphens. The target is always a same-origin path like `/en`, and `//host`, `/\host` or a full URL cannot be produced. The tests (`createLanguageRedirectLoader.util.test.ts`) confirm an unknown cookie value like `fr` falls back, and that hand-built tables with `\evil.example` or `/evil.example` throw at creation. The analyzer's trace has no real source: it starts at "module-source" line 1, col 0, with 0 hops, and calls the URL shape "dynamic-origin". That is a guess based on the template string, not a tracked flow.
