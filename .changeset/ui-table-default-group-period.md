---
'@lcabrera/ui': minor
---

`TableColumn` takes `grouping`, a `TableColumnGrouping` with two options. `defaultPeriod` names the period a new group key on the column starts at, for example `{ defaultPeriod: 'day' }`; the header menu and the settings drawer both apply it, and it is ignored when the column's capability does not offer that period. `isRawPeriodHidden: true` leaves Raw out of the key's period select, so a new key starts at `defaultPeriod` or else at the first period offered. A key that is already raw, such as one read from a URL with no period, keeps Raw in its select until another period is chosen. A column without either option groups and lists its periods as before.
