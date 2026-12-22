---
'@lcabrera/ui': patch
---

A navbar link item now passes all of its router link props to the anchor, such as `target`, `rel`, `aria-label`, `state` and `prefetch`. Before, only `to` and `end` reached it, so an item meant to open in a new tab opened in the same one. An `aria-label` on the item wins over the label a compact navbar sets.
