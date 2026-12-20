---
'@lcabrera/ui': minor
---

Dates, numbers and currency symbols follow the app's language, in tables, forms and charts, and so does the order of text that a table sorts in the browser. `RootComponent`, `AppProviders` and `TranslationsProvider` take `locale` for an app that needs another one than its language, such as language `en` with locale `en-GB`. `useLocale` gives the locale in use. A column's own locale still wins, then the table's, then the app's, then its language. An invalid or unsupported locale is skipped.

**What changes for an app whose `language` is not `en`:** columns without a locale of their own, read-only form fields, the currency symbol of a form field, date headers of a grouped axis, and chart ticks, point names and data tables were in `en-US` or ISO format and are now in that language. To keep the old output of tables and forms, pass `locale="en-US"`; a chart then writes American dates instead of ISO ones.

**What changes for every app:**

- A `locale` in a table's `metaState` now reaches the ordinary cells. Before, only the group aggregates and the Details tab used it.
- The Details tab of the table settings, the share of a total and the client-side text sort used the locale of the browser or the server. They now use the app's, which is `en-US` when nothing is set.
- A custom cell renderer receives `locale` in its arguments. `TableCellRenderArgs` requires it, so code that builds those arguments itself, such as a test, has to add it.

Sorting a large table in the browser is faster, because the rows share one collator.
