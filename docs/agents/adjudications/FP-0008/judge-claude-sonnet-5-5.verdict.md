FALSE_POSITIVE

Evidence:

- The sink is `redirect(`${url.pathname}${url.search}`)` at line 72 of `persist-cookie.action.ts`. The target is not attacker-controlled as a host.
- `url` comes from `parseCurrentPath(currentUrl)`. That function accepts only strings that start with `/`, don't start with `//`, contain no backslash, and are entirely printable ASCII. That excludes tabs, newlines and spaces.
- It then builds `new URL(currentUrl, 'http://path.invalid')`. After that normalization it rejects any `pathname` that starts with `//`. This closes the `/.//evil.com` case, because dot-segment removal would otherwise leave `//evil.com` as the pathname.
- The redirect string is only `pathname + search`. The pathname always starts with a single `/`, so it is a same-origin relative path. The search string is serialized by `URLSearchParams` and can't change the host.
- The action also calls `isSameOriginRequest` first. It refuses requests whose `Sec-Fetch-Site` header isn't `same-origin`. Without that header it falls back to an Origin-versus-Host check.
- The analyzer's own explanation says its candidates "do not prove attacker control, missing sanitization, or exploitability". Its taint confidence is only "module-level", and its trace is just the module top, with no real data-flow path.

Check: The rule would be real if some `currentUrl` could produce a redirect target with an external host. Candidates were `//host`, `/\host`, `/.//host`, control characters, and a bypass of the same-origin check. I read `parseCurrentPath.util.ts`, `isSameOriginRequest.util.ts` and the action itself, and each candidate is rejected by the checks above. I did not search for other callers or tests; the only input is the `currentUrl` form field, which is checked inside this action.
