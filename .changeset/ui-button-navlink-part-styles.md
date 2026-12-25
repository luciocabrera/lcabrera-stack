---
'@lcabrera/ui': minor
---

`Button` and `NavLink` take `labelStylex` and `iconStylex`, applied after the package's own styles on the label and on the icon box, so a caller can size an icon other than 20px or restyle the label without a reset.

`hasLabelWrapper={false}` renders the children straight into the element, where each one is a flex item spaced by the element's `gap`: an icon, a word and a count, for example. The label box is then gone, so there is no ellipsis and no collapse to the icon. An icon-only button or link keeps its label box. An `inline` link has no `gap`, so its children flow with the surrounding text.

`NavLink` takes `activeStylex`, applied after `customStylex` only while the link is active.

The label's clip edge now sits a few pixels outside its text, padding cancelled by an equal negative margin, so the last glyph of a label that fits is drawn whole; a long label still truncates with an ellipsis, and the label's size and position do not change.

The README says to override padding with `paddingBlock` and `paddingInline`, since a `padding` shorthand loses to the sizes' longhands.
