---
'@lcabrera/server': minor
---

A period group on a `timestamptz` column now runs in the column's zone from `timeZones`. Before, `createTablePageReader` truncated every such group in UTC whatever `timeZones` said, so a day group could count rows that a date filter on the same day put on the next day, and opening the group showed different rows from the ones it counted. Now the grouped read truncates in the zone, the group's label is the period in the zone, and opening a group reads from its start up to the next period's midnight in the zone. A day that is an hour short or long across a daylight-saving change keeps all of its rows. A `date` or `timestamp` column, and a column left out of `timeZones`, group as before.

A grouped descriptor takes `timeZones`, keyed like `periods`, and binds each zone as a parameter of `date_trunc`. A key with a zone takes the leading parameters, ahead of the aggregate and `WHERE` values; without `timeZones` the SQL is unchanged. `GroupKeyTruncation` carries the key's `timeZone`, and `toGroupKeyTruncations` takes `timeZones` to set it.
