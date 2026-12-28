---
'@lcabrera/ui': patch
---

- The buttons of a `ConfirmDialog`, a `Form` footer and every other `ActionButtons` row show their whole label. They share the row as before, and go under each other when a label does not fit. A button with an icon still shortens its label.
- A `Modal`, `ConfirmDialog` or `SidePanel` that is removed while it is open gives the focus back to the control that opened it. `onClose` is not called for that.
- jsdom has no `dialog.close()`. A test that stubs it has to unmount before it takes the stub away, since an open dialog now calls it when it is removed.
