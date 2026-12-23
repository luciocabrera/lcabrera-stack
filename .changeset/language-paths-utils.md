---
'@lcabrera/utils': minor
---

Add helpers for a site whose language is the first segment of the path, under `@lcabrera/utils/language/*`. `definePagePaths` types a table of page paths per language, with its language order, its default language and its collections, whose items keep their id in every language. A page or a language missing from the table is a type error. A language that is not a language tag throws, and so does a path outside its language's segment or one that ends with `/`; `assertLanguageTags` is the language check on its own. `getLanguageFromPathname` reads the language of a path. `translatePathname` answers the same page in another language, keeping a collection item's id and mapping other pages by their id. `getPreferredLanguage` answers the best supported language for an `Accept-Language` header, or `undefined` when none matches.
