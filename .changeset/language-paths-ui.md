---
'@lcabrera/ui': minor
---

`createLanguageRedirectLoader`, from `@lcabrera/ui/server`, builds the loader of `/` for a site whose language is the first segment of the path. It redirects to `/<language>`: the language saved in the `<appId>-language` cookie, else the best one for `Accept-Language`, else the default language of a `definePagePaths` table from `@lcabrera/utils`. The redirect carries `Cache-Control: no-store` and `Vary: Accept-Language, Cookie`.
