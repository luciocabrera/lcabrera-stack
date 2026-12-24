---
'@lcabrera/ui': minor
---

`TextInput`, `Textarea` and `Checkbox` draw their border in the error color when `aria-invalid` is set to anything but `false`, inside `Form` and outside it. `customStylex` is still applied last, so a caller can draw the state another way. `Form` fields set `aria-invalid` from their error, so an invalid field now looks invalid too. Tests now pin that `serverErrors` passed without a submit show at their fields without moving the focus, and that `{}` clears them.
