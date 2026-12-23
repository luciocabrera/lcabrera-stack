---
'@lcabrera/ui': minor
---

`createLanguageRedirectLoader`, from `@lcabrera/ui/server`, builds the loader of `/` for a site whose language is the first segment of the path. It redirects to `/<language>`: the language saved in the `<appId>-language` cookie, else the best one for `Accept-Language`, else the default language of a `definePagePaths` table from `@lcabrera/utils`. The redirect carries `Cache-Control: no-store` and `Vary: Accept-Language, Cookie`. It throws when it is created if a language of the table is not a language tag, so a table built by hand cannot send `/` to another site.

`saveLanguagePreference({ appId, language })` saves the language a reader picks without any provider, so a page outside `AppProviders` can call it. It posts to the persist-cookie action with `keepalive`, and the server's answer sets the same `<appId>-language` cookie, so nothing writes `document.cookie` in the browser. `buildPersistCookieEntry` and `PERSIST_COOKIE_ACTION` are exported from the root barrel too, for a cookie of your own. The persist-cookie action is a route the app registers at `/_action/persist-cookie`; the README shows it.
