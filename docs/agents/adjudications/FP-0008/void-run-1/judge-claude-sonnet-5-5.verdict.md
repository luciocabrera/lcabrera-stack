FALSE_POSITIVE

Evidence:

- **The sink.** `persist-cookie.action.ts:72` calls `redirect(`${url.pathname}${url.search}`)`. `url` comes from `parseCurrentPath(currentUrl)`, and `currentUrl` is user-supplied form data.
- **The path check.** `parseCurrentPath.util.ts` accepts only strings that:
  - start with `/` but not `//`;
  - contain no backslash;
  - are entirely printable ASCII (`[!-~]`), which excludes tab, CR and LF.
- **The base URL.** The string is parsed against the fixed base `http://path.invalid`, so the attacker cannot choose the origin.
- **The normalisation bypass.** The code rejects any parsed `pathname` that starts with `//`. This closes the case where `/.//evil.com` or `/..//evil.com` normalises to `//evil.com`.
- **The redirect target.** It is built only from `pathname` and `search`. It always starts with a single `/` followed by a non-slash character. That is a same-origin relative redirect, so it cannot be a protocol-relative or absolute URL.
- **The request check.** `isSameOriginRequest.util.ts` checks `Sec-Fetch-Site` and `Origin` first, and the action returns 403 for cross-origin requests. This gives a second layer against cross-site abuse.
- **The analyzer's own report.** The trace is `module-level` taint with no real source-to-sink flow. The sink is only marked `dynamic-origin`, and the rule says it does not prove exploitability.

Check: The rule would be real if `currentUrl` could produce a redirect target that was absolute or began with `//` or `/\`. The way to get there would be a caller of `redirect` that bypasses `parseCurrentPath`, or an input that survives URL normalisation with a leading `//`. I read `persist-cookie.action.ts` (the only redirect in the action, at line 72), `parseCurrentPath.util.ts` and `isSameOriginRequest.util.ts`. Line 72 is reached only after `parseCurrentPath` succeeds. The `//` pathname check runs after normalisation, and tabs, newlines and backslashes are rejected beforehand. I found no other path to the sink.
