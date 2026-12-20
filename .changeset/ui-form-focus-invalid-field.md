---
'@lcabrera/ui': minor
---

A failed submit of `Form` takes the reader to the first invalid field. The field gets the focus and scrolls to the middle of the form. A collapsed group or an inactive tab that holds it opens first.

`serverErrors` that arrive after a submit do the same, once. If the reader changed a value while the request ran, the focus stays where they are typing. A form that first renders with `serverErrors` shows them and does not move the focus.

A `custom` field takes part when it puts `fieldId` on an element that can take the focus. Without one, the form scrolls to the error and the focus stays where it was.
