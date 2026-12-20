---
'@lcabrera/ui': patch
---

The active navigation link is readable in the light theme, where it was white on a transparent fill. It now uses `brandPrimaryBackground` and `brandPrimaryCardText` in both themes, and its border uses `brandPrimaryCardText`, so it still stands out in a theme whose `brandPrimaryBackground` matches the navigation. Links in `MarkdownRenderer` and the focus rings of radio options, tabs, switches and draggable rows use `brandPrimaryCardText` too: `brandPrimary` is transparent in the light theme and close to the background in the dark one.
