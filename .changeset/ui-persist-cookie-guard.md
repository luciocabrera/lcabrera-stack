---
'@lcabrera/ui': minor
---

The persist-cookie action (`@lcabrera/ui/routing/actions/persist-cookie.action`) now writes only the cookies this package builds, and refuses a request it used to accept.

It answers `400`, and sets no cookie, when `entries` is not a JSON list of entries (it used to throw a `500`), when a cookie name is not one of the theme, language or global-settings cookies (with or without an `appId` prefix) or a table's `table-state-…` slice cookie, when a theme value is not `light`, `dark` or empty, when a settings or table value is not the package's versioned payload, when any value is longer than `MAX_COOKIE_ENTRY_VALUE_LENGTH`, and when `currentUrl` is not a path (one leading `/`, no `\`, no space or control character, no scheme, and not normalising to `//…`). A redirect's `Location` is now that relative path and query, where it used to be an absolute URL built from `request.url`.

It answers `403` when `Sec-Fetch-Site` is anything but `same-origin`. Without that header, it answers `403` when the `Origin` host is not the request's host, read from `request.url`, `Host` or the first `X-Forwarded-Host`. The scheme is not compared, so a save behind a proxy that ends TLS still passes. A request with neither header is still accepted.

A cookie of an app's own, saved through this action with `buildPersistCookieEntry`, is now refused; it needs an action of the app's own.

An entry that only changes a query param no longer sets a cookie named `undefined`.

`saveLanguagePreference` now posts `currentUrl` as the page's path and query rather than its full URL, so the action accepts it.
