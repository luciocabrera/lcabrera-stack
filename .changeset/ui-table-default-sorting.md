---
'@lcabrera/ui': minor
---

`createTableRouteLoader` takes `defaultSorting`, the order a request opens in when its URL has no `sorting` param. The primary key is still appended as the tiebreak, an entry naming a column that is not in `columns` is dropped the same way one in the URL is, and a sort in the URL overrides the default. On a route with a default, clearing the sort in the grid writes `sorting={}` to the URL, so the loader runs again and the rows, the column headers and the next page all go back to primary-key order. The default comes back only on a URL with no `sorting` param. `metaState.hasDefaultSorting` tells the client that the route has a default. Routes without one write the same URLs as before.
