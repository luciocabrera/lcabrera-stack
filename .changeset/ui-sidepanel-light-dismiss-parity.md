---
'@lcabrera/ui': patch
---

A `SidePanel` with `isLightDismiss` now behaves the same in a browser without `closedby` as in one with it. An outside press fires a cancelable `cancel` before it closes the panel, so an `onCancel` that calls `preventDefault()` keeps the panel open on both paths. Escape closes a panel shown without an overlay on both paths, as `closedby="any"` does natively, unless a handler prevents the key or the `cancel`. While a dialog opened after the panel is still open, such as a `Modal` over it or a second panel, a press or Escape goes to that dialog and the panel stays open, as in a browser with `closedby`. A panel without `isLightDismiss` behaves as before.
