FALSE_POSITIVE

Evidence:

- **Sink:** `createLanguageRedirectLoader.util.ts:45` calls `redirect(\`/${language}\`)`. The target always starts with a literal `/`followed by`language`.
- **Source of `language`:** it comes from one of three places.
  - `getLanguageFromCookie` returns `languages.find((l) => l === saved)`. The result is an element of the configured list, or `undefined`.
  - `getPreferredLanguage` looks up the parsed Accept-Language tags with `languages.find(...)`. It also returns only configured elements, or `undefined`.
  - Otherwise `language` is `defaultLanguage`, which is configuration.
- **Configured values:** `assertLanguageTags([...languages, defaultLanguage])` runs when the loader is created. It throws unless every tag matches `[a-z]{2,8}(-[a-z0-9]{1,8})*`. A configured value therefore cannot contain `/`, `\`, `:` or `.`, so `//evil.com` cannot be built.
- **Analyzer trace:** it is module-level only, with the source at line 1 (the file start), so it shows no real flow of attacker data to the sink. The request cookie and header are never interpolated into the target. They are only compared against the allowlist.

Check: The rule would be real if an attacker-controlled string reached the template. That could happen if the cookie or Accept-Language value were returned unfiltered, or if `languages` or `defaultLanguage` could hold values like `/evil.com`. I read `getLanguageFromCookie.util.ts`, `packages/utils/src/language/get-preferred-language.util.ts` and `assert-language-tags.util.ts`. Both getters return only elements of the allowlist, and the assertion validates the allowlist. I found no unfiltered path. I did not search the call sites of `createLanguageRedirectLoader`. The assertion validates whatever `paths` they pass, so it does not matter what they pass.
