---
'@lcabrera/server': minor
---

`toDayText` turns a `date` column into its day, `YYYY-MM-DD`. The driver reads
such a column as midnight in the server's own zone, which a date input cannot
show and `toISOString()` can move to the day before.
