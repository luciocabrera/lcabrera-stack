---
'@lcabrera/ui': minor
---

`Select` shows its whole text in WebKit, the engine of Safari, at every size and with a mouse or a touch screen. WebKit cut the top and bottom of the letters. Each size keeps its height.

`Select` now draws its own arrow, the same in every browser, in the colour of the text. A `customStylex` that sets `backgroundImage` replaces the arrow. The arrow keeps 24px at the end of the select, which `paddingInlineEnd` changes and `paddingInline` does not.

A disabled `Select` is dimmed to 60% in every browser, as a disabled `Button` is. Only Chromium dimmed it before, to 70%.
