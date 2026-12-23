---
'@lcabrera/ui': patch
---

`VirtualSelect` now honours `shouldShowLoadedCount`. It defaults to `true`, so a select that does not set it still shows the count. With `false`, the footer leaves out the loaded count, and a select without checkboxes (`mode='single'`) renders no footer at all.

The list footer, in `VirtualSelect` and in a standalone `VirtualList`, is now the last row of the option list's bordered box, under a divider and on the list's background. It used to sit below that box on whatever was behind it, which in an open dropdown meant the transparent popover over the page.
