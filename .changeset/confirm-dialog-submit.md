---
'@lcabrera/ui': minor
---

`ConfirmDialog` can now submit a form.

`submit` (`{ form?, name?, value? }`) renders the confirm button as `type="submit"` with those attributes, so it is the form's submitter and its name and value arrive with the form data. With `form` set to a form's `id`, the dialog does not have to sit inside that form. `onConfirm` still runs on the click, before the submission; the dialog closes when `isOpen` turns false, and must stay mounted until then.

Without `submit` the confirm button stays `type="button"`, and every other prop behaves as before.
