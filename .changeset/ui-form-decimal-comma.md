---
'@lcabrera/ui': patch
---

A Form `number` or `currency` field no longer drops a decimal comma. It reads what is typed with the decimal mark of the app locale, so 45,5 in Spanish is 45.5, and a point too where the locale does not group thousands with one. Text that does not read as a number stops the submit and shows the new `form.notANumber` text, which an app can translate. The action receives the number written with a point while JavaScript runs.

The field is now a text input with `inputMode="decimal"`, so it has no spin buttons and no `min`, `max` or `step` attributes; `clientValidation` still checks `min` and `max`.
