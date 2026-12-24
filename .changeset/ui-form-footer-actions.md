---
'@lcabrera/ui': minor
---

`Form` takes `footerActions`: buttons drawn in its footer after Submit and Cancel. Each is called as `onClick({ values })` with the values at the click, edits not yet sent included, and sends nothing itself. Each is drawn like Cancel unless it is given a `variant`, and it can be `isDisabled`. `hasSubmit={false}` drops the Submit button, and the form then refuses every submit, Enter in a single input included. A form with no Submit, no Cancel, no actions and no `children` draws no footer.
