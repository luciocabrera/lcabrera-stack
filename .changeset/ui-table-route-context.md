---
'@lcabrera/ui': minor
---

`createTableRouteLoader` passes the route's `context` to `fetchPage` and `resolveLockedFilters`, beside the `request`. A source can read what your middleware set, such as the signed-in user, without parsing the request again. A source that reads only `request` needs no change. If your own code calls a `TableRouteSource`'s `fetchPage` directly, for example in a test, it now has to pass a `context` too.
