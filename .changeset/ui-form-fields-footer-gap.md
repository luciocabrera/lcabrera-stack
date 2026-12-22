---
'@lcabrera/ui': patch
---

`Form` now leaves space between the last field and the footer. Before, the footer's top border touched the last input, because the fields list had a gap between fields but none after the last one. The same edge cut off a focused field's focus ring: the list scrolls, and a scroll container clips whatever is drawn past its edges. The list now has block-end padding of `spacing.md`, and `spacing.xxs` at block-start and on both inline edges. That clears the widest ring a field control draws, which is a `2px` outline at a `2px` offset. A form whose only node is a tab group keeps the footer gap too, and each tab panel's fields get `spacing.xxs` of block padding, because the tabs scroll in a container around the panels and each panel sits flush against its top and bottom edges.
