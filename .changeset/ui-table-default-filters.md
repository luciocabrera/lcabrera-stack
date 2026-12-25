---
'@lcabrera/ui': minor
---

`createTableRouteLoader` takes `defaultFilters`, an object keyed by the row's fields with a `ColumnFilter` for each, for example `{ placed_on: { operator: 'after', type: 'date', value: today } }`. The keys are checked against the row type. A request whose URL has no `filters` param is read with the default: `fetchPage` receives it, and it shows in the column settings, their chips and the table settings filters like any other filter. An entry naming a column that is not in `columns`, or a filter the column cannot apply, is dropped as it would be from the URL. Filters in the URL override the default. Removing the last filter writes `filters={}`, so the default does not come back on the next request, and a group-details link carries the default while the URL names no filters. Routes without the option, or with `includeFilters: false`, behave as before. `TableCapabilityState` gains `hasDefaultFilters`.
