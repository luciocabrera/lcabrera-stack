---
'@lcabrera/ui': minor
---

One setting can now decide which actions ask for confirmation. Pass it to `ConfirmationProvider`: actions of kind `everyday` and `message` ask unless the setting switches them off, and `always` cannot be switched off. `useConfirmedAction` gives the props of a button and its `ConfirmDialog`, including a button that submits a form with a name and value. `Form` takes `toConfirmation`, which gets the values after validation and returns the question to ask before the form is sent. Nothing changes for an application that uses none of these.
