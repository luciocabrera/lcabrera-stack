FALSE_POSITIVE

Evidence:

- `case.json` flags line 72, `redirect(\`${url.pathname}${url.search}\`, { headers })`, as CWE-601 open redirect. The analyzer's own trace is intra-module: the "source" is the module header at line 1 with `hop_count: 0`, and it reports `taint_confidence: module-level`. Its explanation calls the finding an unverified candidate.
- `persist-cookie.action.ts` takes `currentUrl` from `formData`. It passes through `isSameOriginRequest`, then `parseCurrentPath`, and only then reaches the sink. The redirect is built from `url.pathname` and `url.search` of a URL parsed against a dummy base, so the `Location` value is never an absolute URL.
- `parseCurrentPath.util.ts` accepts only input that starts with a single `/`, does not start with `//`, contains no `\`, and is printable ASCII with no whitespace or control characters. It also rejects any parsed `pathname` that starts with `//`. So the redirect target always begins with exactly one `/` and no host or scheme. A browser cannot treat that as an off-site location, and `://`, `\`, tab and newline bypasses are all excluded.
- `parseCurrentPath.util.test.ts` covers the bypass shapes: `https://evil.example/`, `//evil.example`, `/\evil.example`, `/.//evil.example`, `/..//evil.example`, `javascript:`, and tab or space inside the path.
- `.changeset/ui-persist-cookie-guard.md` describes this exact change: `currentUrl` must be a path, and the `Location` is now that relative path where it used to be an absolute URL built from `request.url`. The sink is the one the changeset set out to make safe.

Check: Searched `packages/ui/src/routing/actions/**` and the repo for `persist-cookie`, `persistCookie` and related names. Attacks tried:

- Absolute or protocol-relative `currentUrl` (`https://…`, `//…`): rejected by `isPathOnly` and by the `//` check in `parseCurrentPath.util.ts`.
- Backslash variant `/\evil`: rejected by the `\` check, covered by the test.
- Dot-segment variants `/.//x` and `/..//x`: normalize to a `//` pathname and are rejected by the post-parse check, covered by the test.
- Whitespace or control characters smuggled into the path (tab, newline, space): rejected by the printable-ASCII regex, covered by the test.
- Scheme injection (`javascript:`, `http:`): fails `startsWith('/')`, covered by the test.
- Cross-origin callers to reach the sink: `isSameOriginRequest` returns 403 when `Sec-Fetch-Site` is not `same-origin`, or when `Origin` is foreign. Requests with neither header are still accepted, but that only affects who can trigger a same-origin redirect, not where it can point.
- Tainted `url.search`: re-serialized through `searchParams.toString()`, so it cannot add a host or scheme to the target.

The one residual caveat is that requests without `Sec-Fetch-Site` or `Origin` are accepted. That is a CSRF-style concern on the cookie write, not an open redirect, because the redirect target stays a same-origin path under every input.
