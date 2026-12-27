---
'@lcabrera/ui': minor
'@lcabrera/utils': minor
---

A day without a time, such as `2026-01-01`, now shows as that day in every time zone. `formatDate` read it as midnight UTC and wrote it in the zone of the runtime, so a reader west of UTC saw the day before in a `Table` date cell and in a `Form` in view mode. `timeZone` no longer moves such a day and `timeStyle` adds no time to it, so `timeZone: 'UTC'` on a column only for this can go. Values with a time are written as before, and so is a `Date` object, which some database drivers give for a `date` column: it is a moment, so the zone still applies. `@lcabrera/utils` also exports `isDayWithoutTime`, which tells such a value from one with a time.
