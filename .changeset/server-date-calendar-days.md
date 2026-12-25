---
'@lcabrera/server': minor
---

A date filter now selects whole calendar days. `toDateQueryFilters`, and with it `toQueryFilters` and every read of `createTablePageReader`, maps each operator to `>=` and `<` bounds on the start of a day: `equals` keeps the day, `after` starts at the next day, `before` ends before the day, and `between` keeps both of its days. Before, the bounds were the bare dates, which Postgres casts to midnight. On a `timestamptz` column that made `equals` keep only rows at exactly midnight, `between` drop every time on its last day after midnight, and `after` keep the day itself. A `date` column selects the same rows as before. A value that does not begin with a real `YYYY-MM-DD` date is compared as it is.

`onOrAfter` and `onOrBefore` are new: from the start of the day, and up to the end of the day.

A day starts at midnight in the database session's time zone. The new `timeZones` option of `createTablePageReader`, `createGroupDetailReads`, `createTableLoaderReads`, `parseTablePageParams` and `toQueryFilters` names an IANA zone per column, and that column's days then start at midnight there, whatever the session's zone. `toDateQueryFilters` takes the same as `timeZone`.

`createTablePageReader` checks `timeZones` when it is created. Its keys are typed as the columns of the row type, and a key outside `target.allowedColumns`, a zone the runtime does not know, or a numeric offset such as `+01:00`, throws a `RangeError` that names the column and the zone. Only zone names such as `Etc/GMT-1` or `Europe/Madrid` are accepted, because Postgres reads an offset's sign as UTC+1 in a timestamp and as UTC−1 in `AT TIME ZONE`. `createGroupDetailReads` throws the same way for an unknown zone or an offset. It is not given the table's columns, so it does not check the keys.
