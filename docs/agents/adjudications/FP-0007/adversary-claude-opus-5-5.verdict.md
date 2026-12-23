FALSE_POSITIVE

Evidence: The redirect target is `` `/${language}` ``, set at `packages/ui/src/routing/loaders/createLanguageRedirectLoader.util.ts:45`. `language` can only come from three places, and each one is an entry of the app's own configured `paths.languages` or `paths.defaultLanguage`. None of them passes request data through.

- **Cookie:** `getLanguageFromCookie` (`packages/ui/src/utils/language/getLanguageFromCookie.util.ts`) reads the cookie value into `saved` and returns `languages.find((language) => language === saved)`. That is the configured string, never the cookie text.
- **Accept-Language:** `getPreferredLanguage` (`packages/utils/src/language/get-preferred-language.util.ts`) returns `languages.find(...)`, either a direct match or a primary-subtag match. Again this is a configured entry, never the header tag.
- **Fallback:** the configured `defaultLanguage`.

When the loader is created, `assertLanguageTags([...languages, defaultLanguage])` (`packages/utils/src/language/assert-language-tags.util.ts`) throws unless every hyphen-separated part matches `^[a-z]{2,8}$` (first part) or `^[\da-z]{1,8}$` (later parts). So every possible value is only letters, digits and hyphens. The target is always a same-origin path like `/en`, and `//host`, `/\host` or a full URL cannot be produced. The tests (`createLanguageRedirectLoader.util.test.ts`) confirm an unknown cookie value like `fr` falls back, and that hand-built tables with `\evil.example` or `/evil.example` throw at creation. The analyzer's trace has no real source: it starts at "module-source" line 1, col 0, with 0 hops, and calls the URL shape "dynamic-origin". That is a guess based on the template string, not a tracked flow.

Check: I tried six attacks and each failed.

1. **Cookie injection** (`my-app-language=/evil.com`, `//evil.com`): `getLanguageFromCookie.util.ts` only returns a strictly equal entry of `languages`. Failed.
2. **Accept-Language injection**, including case tricks and `-` suffixes: `get-preferred-language.util.ts` returns the configured `language`, never `tag`. Failed.
3. **A malicious or hand-built `paths` table** (`\evil.example`, `/evil.example`, `//x`): `assert-language-tags.util.ts` rejects any character outside `[a-z0-9-]`, and the test file checks this. Failed.
4. **A caller skipping the check:** `createLanguageRedirectLoader` is only used in `packages/ui/src/server.ts` (re-export), its own test, `saveLanguagePreference.service.test.ts` and the README example. All go through the factory, so the check always runs. Failed.
5. **A protocol-relative or backslash target from the leading `/`:** that needs `language` to start with `/` or `\`, which the tag check rules out. Failed.
6. **Changing the `languages` array after creation:** the parameter is `readonly`, the typed tables come from `definePagePaths`, and no caller in the repo changes them. It would also take the app's own code to do it, not an attacker. Failed.
