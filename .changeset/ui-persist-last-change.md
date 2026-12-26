---
'@lcabrera/ui': patch
---

Settings changed several times in quick succession keep the last change. On a page's first save, an older change could be the one left in the cookie, so a reload brought it back, and a table's URL could keep the older sorting or filters. When saves overlap, their final values are now sent once more after all of them finish.
