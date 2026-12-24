---
'@lcabrera/ui': minor
---

`Form` takes an optional `onValuesChange({ changedAccessor, values })`. It is called after each edit that changes a value, with every value of the form and the accessor of the field that changed. Its argument's type, `FormValuesChangeArgs`, is exported from `@lcabrera/ui/components/Form/Form.types`. It is not called on mount, when `serverErrors` arrive, or for an edit that leaves the value as it was, and each render's function is the one called. An editor that saves while a person types can now be built on `Form`.
