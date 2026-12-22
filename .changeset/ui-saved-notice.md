---
'@lcabrera/ui': minor
---

Adds `SavedNotice`, a `role="status"` notice to show after a save. `InfoBox` now takes `customStylex`.

- The message comes from the new `savedNotice.message` translation ("Saved."). Pass `message` to replace it.
- With an `href`, an inline link opens the result in a new tab and carries the new-tab hint. Its label comes from the new `savedNotice.link` translation ("See the result"), and `linkLabel` replaces it. Without an `href` there is no link.
- `tone` defaults to `success`. `actions` is a slot for your own controls, and `customStylex` styles the region.
- Auto-dismiss is off by default. `shouldAutoDismiss` removes the notice after `dismissAfterMs` (5000 by default) and calls `onDismiss`. The focus never moves. While focus or the pointer is inside the notice, the timer stops, and it starts over in full when they leave.
- `InfoBox` applies `customStylex` after its own styles, so an override wins over the tone.
