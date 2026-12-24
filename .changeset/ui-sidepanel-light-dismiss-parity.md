---
'@lcabrera/ui': patch
---

A `SidePanel` with `isLightDismiss` fires a cancelable `cancel` before an outside press closes it in a browser without `closedby`, as it does where `closedby` is native. An `onCancel` that calls `preventDefault()` now keeps the panel open on both paths.
