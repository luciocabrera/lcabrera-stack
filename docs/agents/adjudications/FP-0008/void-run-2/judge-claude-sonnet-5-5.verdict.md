FALSE_POSITIVE

Evidence:

- **The flagged code.** The sink is `redirect(`${url.pathname}${url.search}`)` at `persist-cookie.action.ts:72`. The analyzer's evidence says it only saw a "non-literal target". Its taint trace is module-level, with the source at line 1, which is just the import line. It never traced any real data flow.
- **What reaches the sink.** `url` comes only from `parseCurrentPath(currentUrl)`, in `parseCurrentPath.util.ts`.
  - `isPathOnly` requires a leading `/`. It rejects a leading `//`, any backslash, and any character outside printable ASCII. That excludes tabs and newlines.
  - The URL is then parsed against the fixed base `http://path.invalid`. The code rejects any parsed `pathname` that starts with `//`. This closes dot-segment tricks such as `/.//evil.com`, which normalize to `//evil.com`.
  - The sink uses only `url.pathname` and `url.search`. The host never enters the string. The pathname always starts with a single `/`, and the search part is `?…` or empty. The result is always a same-origin relative path.
- **Request-level guard.** `isSameOriginRequest` runs first. It checks `Sec-Fetch-Site`, or falls back to `Origin` against the server host. Cross-site requests get a 403.

Check: The finding would be real if some `currentUrl` value could make `pathname` start with `//` or carry a scheme or host. That could be a protocol-relative value, a backslash, a control character, or a dot-segment that collapses to `//`. I read `packages/ui/src/routing/actions/parseCurrentPath.util.ts` and `isSameOriginRequest.util.ts`. Each of those inputs is rejected before the redirect, and the post-parse `//` check covers the dot-segment case. No other path assigns `url` or builds the redirect target in `persist-cookie.action.ts`.
