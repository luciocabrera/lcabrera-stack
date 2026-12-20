---
'@lcabrera/utils': patch
'@lcabrera/ui': patch
---

An invalid `Date` object now reads as a missing date. `parseDate` returns `undefined` for one, as it already did for text that is no date, and `formatDate` gives an empty string. Before, `formatDate` gave "Invalid Date", or threw a `RangeError` when `timeZone` was set. A table cell with such a value is empty.
