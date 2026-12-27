---
'@lcabrera/ui': minor
---

A `Tabs` without `label` is now named "Sections" for a screen reader, not "Settings tabs". The same goes for the tabs of a `Form` and of `JsonExplorer`, which take no name of their own. The table settings, the column settings and the Settings page keep "Settings tabs". The name is the new `common.sections` translation.

An app whose translations satisfy the complete `Translations` type must add `common.sections` to them, or its typecheck fails. An app that passes partial overrides gets the English default until it adds the text. An app that changed `common.settingsTabs` to name its own strips must now set `common.sections`, or pass `label`. A test that finds an unlabelled strip by the name "Settings tabs" must look for "Sections".
