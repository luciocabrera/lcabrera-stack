---
'@lcabrera/ui': patch
---

A Navbar item with `type: 'button'` now sizes, aligns and takes its props the way a link item does. At the `mini` size a labelled button item used to keep the square `mini` box and clip its label. It now spans its row like a link item. Button and link items both align their label to the start, where a button item used to centre it.

Every `ButtonProps` member that `NavbarButtonConfig` accepts now reaches the rendered `Button`, so `aria-pressed`, `id`, `title` and the other native attributes are no longer dropped. On both item types, the `aria-label`, `customStylex`, `isIconOnly`, `orientation`, `tooltipContent` and `tooltipPlacement` an item sets now win over what the Navbar derives. An item's `customStylex` applies after the Navbar's own style. An item that sets `isIconOnly` is drawn square, with a square list item, and named by its label, as a compact item already was. An item that sets `isIconOnly: false` in a compact Navbar keeps its label, and its list item is as wide as the label. Compact items render as before.
