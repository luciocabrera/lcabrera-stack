---
'@lcabrera/ui': minor
---

`Form` takes a `ref` to a `FormHandle`, exported from `@lcabrera/ui/components/Form/Form.types`, for putting values in after mount. `setValues(values)` changes the given fields, clears their errors and keeps the values the form mounted with as the baseline, so an `edit` form becomes submittable where they differ. `reset(values)` makes the values the new baseline, giving the fields left out their empty value, and `reset()` goes back to the baseline; both clear every error. Neither calls `onValuesChange`.
