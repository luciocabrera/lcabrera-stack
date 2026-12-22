---
'@lcabrera/ui': minor
---

`@lcabrera/ui/server` exports `createSecurityHeadersMiddleware`, a middleware for the root route. For each response it makes a new 16-byte nonce, sets it on `cspNonceContext`, and sends a `Content-Security-Policy` with the nonce in `script-src`, plus `Referrer-Policy`, `X-Content-Type-Options`, `X-Frame-Options` and `Permissions-Policy`. An HTML response gets `Cache-Control: no-store`; any other response keeps its own caching. A header the route already set is kept, except `Cache-Control` on HTML.

`directives` replaces the sources of a directive and `extendDirectives` adds to them, while the other directives keep their defaults. `headers` adds or replaces headers, and `isDevelopment` adds `'unsafe-inline'` to `style-src` for a dev server that injects styles inline.

The README's CSP section now uses the middleware. Its earlier example sent `Cache-Control: no-store` on every response, which overwrote the caching a resource route set on its own response. If you copied that example, send `no-store` on HTML responses only, or switch to the middleware.
