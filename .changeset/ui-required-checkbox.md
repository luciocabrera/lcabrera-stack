---
'@lcabrera/ui': minor
---

A `Form` with a required checkbox is no longer sent while the box is unticked. The field shows its message and takes the focus, and its label now carries the `*` of a required field. Before, `clientValidation.required` did nothing once the value was `false`, so a form that relied on that now stops: remove `required` from a checkbox that may stay unticked. A `boolean` field with `variant: 'toggle'` still passes when it is off.
