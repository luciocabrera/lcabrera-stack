---
'@lcabrera/ui': minor
---

A group key bucketed by a period now shows its period in the table's locale instead of the key the server sends. In `en-GB`, a day key `2026-12-25` shows `Friday, 25 December 2026`, a month `2026-12` shows `December 2026`, a quarter `2026-Q4` shows `Q4 2026` and a year `2026` shows `2026`. The label is formatted in UTC from the key's calendar parts, so the runtime's time zone cannot move it to another day. The column's `format.date` `locale` replaces the table's locale for the label, and its `preset` sets the style of a day, `full` when unset. A quarter's wording is the new `grouping.periodQuarter` translation, `({ quarter, year }) => string`, which receives both numbers written in the locale's digits. Drilling into a group, the URL and the sort order keep the key unchanged, a key without its period's form is shown as it is, and a key not bucketed by a period renders as before.

An app whose translations satisfy the complete `Translations` type must add `grouping.periodQuarter` to them, or its typecheck fails. An app that passes partial overrides gets the English default.
