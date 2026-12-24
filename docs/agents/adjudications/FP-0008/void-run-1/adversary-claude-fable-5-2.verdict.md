FALSE_POSITIVE

Evidence: The flagged sink is `redirect(`${url.pathname}${url.search}`, { headers })` at `packages/ui/src/routing/actions/persist-cookie.action.ts:72`. The taint is real — `currentUrl` comes straight from the posted form body (line 28) — but it cannot produce an off-site target. I could not run anything in this read-only tree, so this rests on reading the code and its tests.

- **Path guard:** `url` exists only if `parseCurrentPath` (`packages/ui/src/routing/actions/parseCurrentPath.util.ts`) accepts the string. It requires a leading `/`, no leading `//`, no `\` anywhere, and printable ASCII `[!-~]` only, so no tab, CR, LF, space or non-ASCII.
- **Normalisation guard:** it then parses against the fixed base `http://path.invalid` and rejects any result whose normalised `pathname` starts with `//`.
- **What is emitted:** only `pathname` and `search` are used; the origin of the parsed URL is never emitted. The Location therefore always starts with a single `/` followed by a non-slash character (or is `/` alone) — a same-origin relative reference.
- **Query string:** `url.search` is rebuilt from `URLSearchParams.toString()` at line 71, so attacker-supplied keys and values from `entries` are percent-encoded and cannot alter the path or authority.
- **Callers:** the only route modules are bare re-exports (`apps/showcase/src/routes/api/persist-cookie/root.ts`, `packages/devkit/assets/workspace/apps/web/src/routes/api/persist-cookie/root.ts`). The two client submitters (`packages/ui/src/hooks/usePersistCookieAction.hook.ts:23`, `packages/ui/src/utils/theme/setThemeCookie.service.ts:26`) send `location.pathname + location.search`.
- **Tests:** `persist-cookie.action.test.ts:272-321` pins 400 with no Location for 17 hostile `currentUrl` values and pins the relative Location for accepted ones. `parseCurrentPath.util.test.ts` repeats the refusals at unit level.

Check: every attack below failed.

1. **Absolute or scheme URL** (`https://evil.example/`, `javascript:alert(1)`, `http://[`, same-origin absolute): fails `startsWith('/')` in `parseCurrentPath.util.ts`; pinned at `persist-cookie.action.test.ts:274-286`.
2. **Protocol-relative `//evil.example`**: fails the `!startsWith('//')` guard.
3. **Backslash variants** (`/\evil.example`, `\\evil.example`), which browsers treat as `//`: rejected by `!includes('\\')`; an encoded `%5C` stays encoded in `pathname`.
4. **Dot-segment normalisation to `//`** (`/.//evil.example`, `/..//evil.example`, `/a/..//evil.example`, and by reasoning `/%2e//evil`): the post-parse `pathname.startsWith('//')` check rejects them; the first three are pinned in the tests.
5. **Tab or newline stripping by the URL parser** (`/\t/evil.example` collapsing to `//evil.example`) and CRLF header injection into Location: the printable-ASCII regex rejects all control characters and spaces before parsing; pinned for `/grid\tx`, `/grid\nx`, `/grid x`.
6. **Encoded slashes** (`/%2F%2Fevil.example`): accepted, but emitted still encoded as `/%2F%2Fevil.example?q=1`, a same-origin path; pinned at `persist-cookie.action.test.ts:305-308`.
7. **Injection through `searchParamKey` / `searchParamValue`** (`applySearchParamUpdates.util.ts`, `isPersistableCookieEntry.util.ts`): values only land after `?` and are percent-encoded; they cannot reach the path or authority.
8. **Authority or userinfo tricks inside the path** (`/@evil.example`, `/;@evil`, `/?//evil`, fragment `#`): with a leading single `/` these are path or query content, and the fragment is dropped because only `pathname` and `search` are emitted.
9. **Another caller passing an unchecked URL to this redirect**: searched `persistCookieAction|persist-cookie\.action` and `currentUrl` across the repo; only the two re-export route modules and the two client submitters exist, and none bypasses `parseCurrentPath`.
10. **Cross-site form driving the redirect** (`isSameOriginRequest.util.ts`): refused with 403 unless `Sec-Fetch-Site` is `same-origin` or the `Origin` host matches a server host; even if this were bypassed, the target is still a relative path.
