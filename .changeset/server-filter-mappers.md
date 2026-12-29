---
'@lcabrera/server': minor
---

An app can change the filter of a column before the table page reader queries it, for a column that stores its values in one form, such as a phone number as digits only. `filterMappers` of `createTablePageReader` takes a function per column that answers the filter to use, or nothing to drop it. Pages, counts and groups all use it. `createGroupDetailReads` and `toQueryFilters` take the same option.
