---
'@lcabrera/ui': minor
---

`RootComponent` and `AppProviders` take `translations`, and `TranslationsProvider` is exported: an app can now replace the texts the table, its filters and settings drawers, the dropdowns and the form write themselves. A text left out stays in English, and a text with a name or number in it is a function. Without the prop the texts are the same as before, apart from the density in the table's Details tab, which now reads "Compact" instead of "compact". The Settings page, the navigation and the charts are not covered yet.

Row and column menus grow to fit their longest item, up to 24rem. They were fixed at their minimum width and cut longer items off.

Removed from `./components/Table/Table.constants`, because they held English texts the table no longer reads: `TABLE_GROUP_NO_AGGREGATE_LABEL`, `TABLE_GROUP_GRAND_TOTAL_LABEL`, `TABLE_GROUP_FILTERED_AGGREGATE_LABEL`, `TABLE_GROUP_SUBTOTAL_SUFFIX`, `TABLE_GROUP_KEY_APPLIED_LABEL`, `TABLE_GROUP_PERIOD_LABELS`, `TABLE_MEASURE_AGGREGATE_SCOPE_LABEL`, `TABLE_SHARE_OF_TOTAL_LABEL`, `TABLE_SHARE_OF_TOTAL_TOGGLE_LABEL` and `TABLE_SHARE_UNAVAILABLE_LABEL`.
