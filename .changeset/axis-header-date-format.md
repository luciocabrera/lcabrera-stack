---
'@lcabrera/ui': minor
---

The headers of a grouped table with a date column on its column axis now follow the `format.date` of that column: its `timeZone`, `locale`, `preset` and `timeStyle`. They used the default format in the zone of the runtime before, so a header could show another day than a cell of the same column, and another day on the server than in the browser. A column without those options keeps its headers.
