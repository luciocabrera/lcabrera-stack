---
governs:
  - ui
---

# ADR-169 — Mark the persist-cookie action's cookies Secure from the request's scheme, with no option

**Status:** Accepted

## Context

`@lcabrera/ui/routing/actions/persist-cookie.action` writes the theme,
language, global-settings and table-state cookies
([ADR-010](./ADR-010-cookie-persistence-server-action.md)). Its `Set-Cookie`
lines carried `expires`, `path=/` and `SameSite=Lax` and never `Secure`, so a
cookie set over HTTPS could also travel over plain HTTP to the same host.

Two constraints narrow the fix. A browser drops a `Secure` cookie that a
plain-HTTP response sets on any host other than `localhost`, so the attribute
cannot be added unconditionally without breaking a plain-HTTP deployment. And
the action is installed as a bare re-export, `export { action } from …`, so it
takes no configuration today.

## Decision

The action adds `Secure` to every cookie it sets, deletions included, when the
request came over HTTPS: `request.url` is `https:`, or the first
`X-Forwarded-Proto` value is `https`, compared case-insensitively.
`isSecureRequest` decides it and `buildSetCookieHeaders` passes the answer to
`buildCookieString`. A plain-HTTP request with neither gets no `Secure`.

Trusting the first `X-Forwarded-Proto` matches the action's same-origin check,
which already trusts the first `X-Forwarded-Host`; both read it through
`readFirstHeaderValue`.

There is no `secure` option. The rule is automatic only.

## Consequences

- A site served over HTTPS, directly or behind a proxy that ends TLS and sets
  `X-Forwarded-Proto`, gets `Secure` cookies with no change on its side.
- A proxy that ends TLS and sends neither an `https:` URL nor
  `X-Forwarded-Proto` gets no `Secure`, and there is no switch to force it. The
  fix is in the proxy: send the header.
- A client can send `X-Forwarded-Proto: https` over plain HTTP. The cookie it
  gets back is `Secure`, which only changes what its own jar keeps, the same
  reach a client already has over this action.
- The package's internal `buildCookieString` and `buildSetCookieHeaders` take
  an optional `secure`, `false` when left out, so a caller that builds a cookie
  string only to read it back is unchanged. The action passes it every time.

## Alternatives considered

- **A `secure` option, `'auto'` by default, or `true`/`false`.** Rejected. The
  action is a bare export, so an option means a factory and a second export for
  every installer to choose between. `true` adds nothing over `'auto'` on an
  HTTPS request and breaks a plain-HTTP one on any host but `localhost`, and
  `false` only takes the protection away. The one case it would cover, a proxy
  that hides the scheme, is better fixed by the proxy.
- **`Secure` on every cookie.** Rejected: a plain-HTTP deployment on a host
  other than `localhost` would lose every preference the action writes.
- **Reading the standard `Forwarded: proto=` header as well.** Not done: the
  action reads only `X-Forwarded-*` today, and parsing `Forwarded` is a second
  header grammar for the same signal. A proxy that sends only `Forwarded` gets
  no `Secure` until a later change adds it.

## References

- [#1938](https://github.com/luciocabrera/lcabrera-stack/issues/1938)
- [#1913](https://github.com/luciocabrera/lcabrera-stack/pull/1913), the
  same-origin check whose `X-Forwarded-Host` trust this matches
