---
'@lcabrera/ui': minor
---

A `Form` field takes `type: 'tel'`, which renders `<input type="tel">` so a touch device shows its phone keyboard. Every text field (`text`, `email`, `password`, `tel` or `textarea`) takes `inputMode`, which goes on the control: `'numeric'` shows the number keyboard for a code of digits. `BaseFieldType` includes `'tel'`, so the `field` builder makes one too. Neither option checks or formats the value, and a field without them renders as before.
