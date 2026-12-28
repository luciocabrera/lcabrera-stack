---
'@lcabrera/ui': patch
---

- A `VirtualSelect` at the very end of a scrolling container stays open when opened. Its field no longer gets a pixel shorter as the list opens below it, and a scroll of a pixel no longer closes the list. Scrolling the field away still does.
- The search of a `VirtualSelect` is empty each time its list opens. The text used to stay after the list closed.
