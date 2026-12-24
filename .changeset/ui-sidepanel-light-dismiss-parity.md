---
'@lcabrera/ui': patch
---

A `SidePanel` with `isLightDismiss` now behaves the same in a browser without `closedby` as in one with it. An outside press fires a cancelable `cancel` before it closes the panel, so an `onCancel` that calls `preventDefault()` keeps the panel open on both paths. Escape closes a panel shown without an overlay on both paths, as `closedby="any"` does natively, unless a handler prevents the key or the `cancel`. A panel without `isLightDismiss` behaves as before.
