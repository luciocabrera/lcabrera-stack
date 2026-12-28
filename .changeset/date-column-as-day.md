---
'@lcabrera/server': minor
---

`createTablePageReader` returns a `date` column as its day, such as `2026-03-05`, instead of a `Date` at midnight in the server's time zone, so a table shows the stored day in every browser. This covers rows, group keys, `min` and `max`, and the cursor and group filter built from them. Change the type of such a column from `Date` to `string` in the reader's row type.

`selectRows` and `selectGroupedRows` take the driver's type parsers as `types`, and `DAY_TEXT_TYPES` from `@lcabrera/server/db/db.constants` gives your own reads the same day texts. Without it they return a `Date` as before.
