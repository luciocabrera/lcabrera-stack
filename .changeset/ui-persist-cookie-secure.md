---
'@lcabrera/ui': patch
---

The persist-cookie action (`@lcabrera/ui/routing/actions/persist-cookie.action`) now adds `Secure` to every cookie it sets, a deletion included, when the request came over HTTPS: `request.url` is `https:`, or the first `X-Forwarded-Proto` is `https`, as a proxy that ends TLS sends it. A plain-HTTP request with neither, such as development on `localhost`, still gets no `Secure`. There is no option to force it either way; a proxy that ends TLS without sending `X-Forwarded-Proto` should send it.
