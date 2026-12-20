---
'@lcabrera/ui': patch
---

The date filter of a table that filters in the browser now compares days. Before, it compared the cell's exact time with midnight UTC of the chosen day. So "equals" missed every value with a time of day, "between" dropped the last day after midnight, and "after" kept the rest of the chosen day.

The day is the one the cell shows: in the `timeZone` of the column's `format.date`, or in the zone of the runtime without one. A column of days without a time, such as `2026-01-01`, filters as before. If your code sets a date filter whose value has a time, the filter now uses only its day.

Filters that run on a server are not changed.
