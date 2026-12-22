---
'@lcabrera/ui': minor
---

`ConfirmDialog`'s `description` accepts any `ReactNode`, and it is now the dialog's accessible description.

- A string still renders as a paragraph. Any other node renders inside a `<div>`, so block content stays valid HTML.
- The dialog's `aria-describedby` names the description, whether it is a string or a node, and is absent without one.
- `Modal` takes an `aria-describedby` prop, passed to its `<dialog>`.
