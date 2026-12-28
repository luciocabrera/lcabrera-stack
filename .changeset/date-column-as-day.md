---
'@lcabrera/server': minor
---

`createTablePageReader` returns a `date` column as its day, such as `2026-03-05`, instead of a `Date` at midnight in the server's time zone, so a table shows the stored day in every browser. This covers rows, group keys, `min` and `max`, and the cursor and group filter built from them. `timestamp` and `timestamptz` columns stay a `Date`.

What to change: in the row type you give the reader, make each `date` column a `string` (`string | null` if it can be empty), then fix what the type check reports. Do this first, because the type check cannot see the change by itself: with the column still typed as a `Date`, code such as `row.starts_on.getTime()` or `toDayText(row.starts_on)` compiles and throws a `TypeError` when it runs. Drop `toDayText` on these values, since they are already the day. `formatDate` and a `date` column of `Table` take the text as it is. `new Date('2026-03-05')` is midnight in UTC, so it can read as the day before in a zone behind it.

`selectRows` and `selectGroupedRows` take the driver's type parsers as `types`, and `DAY_TEXT_TYPES` from `@lcabrera/server/db/db.constants` gives your own reads the same day texts. Without it they return a `Date` as before.
