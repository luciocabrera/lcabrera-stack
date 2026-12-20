---
'@lcabrera/ui': minor
---

A page now hydrates under a nonce-based `Content-Security-Policy`. `createHandleRequest` puts the nonce on the inline scripts React Router streams after the shell too. Before, they had none and the browser blocked them.

`cspNonceContext` is exported from `@lcabrera/ui/server`. Set the nonce on it in a middleware of the root route and pass the loader's `context` to `getRootLoaderData`, and no request header is needed. A nonce set there wins over the `x-csp-nonce` header, which keeps working.

`AppDocument` keeps the nonce the document was served with. Before, a client navigation replaced it with the nonce of a later response, which the policy of the page does not allow.

An empty `x-csp-nonce` header now counts as no nonce.
