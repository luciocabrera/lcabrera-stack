---
'@lcabrera/ui': minor
---

- A static `Table` with `compactLayout='cards'` takes `viewMode`: `'adaptive'` (the default, as before), `'table'` or `'cards'`.
- It also takes `viewSwitchKey`, a fixed name for the table. With it the reader gets a "View" list to pick one of the three. The choice is saved under that name in the global settings cookie, so the server renders it on the next visit.
- New texts: `table.viewMode` and `table.viewModes`. An app that translates the package should add them.
