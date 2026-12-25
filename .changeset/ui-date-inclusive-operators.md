---
'@lcabrera/ui': minor
---

A date filter offers the operators `onOrAfter` and `onOrBefore`, which keep the day itself and every day after or before it. The operator select lists them as `On or after` and `On or before`, which an app translates through the new `onOrAfter` and `onOrBefore` texts of `dateOperators`. A table that filters in the browser compares them by the day the cell shows, as it does the other date operators, and the `filters` URL param writes them as `oa` and `ob` and reads them back.

An app whose translations satisfy the complete `Translations` type must add `dateOperators.onOrAfter` and `dateOperators.onOrBefore` to them, or its typecheck fails. An app that passes partial overrides gets the English defaults.
