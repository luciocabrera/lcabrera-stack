---
'@lcabrera/ui': patch
---

The persist-cookie action (`@lcabrera/ui/routing/actions/persist-cookie.action`) now writes only the cookies this package builds, and refuses a request it used to accept.

It answers `400`, and sets no cookie, when `entries` is not a JSON list of entries (it used to throw a `500`), when a cookie name is not one of the theme, language or global-settings cookies (with or without an `appId` prefix) or a table's `table-state-…` slice cookie, when a theme value is not `light`, `dark` or empty, when a settings or table value is not the package's versioned payload, when any value is longer than `MAX_COOKIE_ENTRY_VALUE_LENGTH`, and when `currentUrl` is on another origin than the request. A redirect therefore never leaves the request's origin.

It answers `403` when `Sec-Fetch-Site` is anything but `same-origin` or `Origin` is not the request's own. A request with neither header is still accepted.

An entry that only changes a query param no longer sets a cookie named `undefined`.
