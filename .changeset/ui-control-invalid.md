---
'@lcabrera/ui': minor
---

`TextInput`, `Textarea` and `Checkbox` draw their border in the error color when `aria-invalid` is set to anything but `undefined`, `false` or `'false'`, inside `Form` and outside it. `customStylex` is still applied last, so a caller can draw the state another way. In `Form`, a `text`, `email`, `password`, `textarea`, checkbox `boolean`, `number`, `currency`, `date` or `datetime` field with an error now draws that border. Toggle, select, radio and file fields look as before. Tests now pin that `serverErrors` passed without a submit show at their fields without moving the focus, and that `{}` clears them.
