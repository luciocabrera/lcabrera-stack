---
'@lcabrera/ui': minor
---

`Form` takes an optional `onValuesChange(values, changedAccessor)`. It is called after each edit that changes a value, with every value and the accessor of the field that changed. It is not called on mount, when `serverErrors` arrive, or for an edit that leaves the value as it was, and each render's function is the one called. An editor that saves while a person types can now be built on `Form`.
