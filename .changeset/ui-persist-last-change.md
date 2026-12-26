---
'@lcabrera/ui': patch
---

Settings changed several times in quick succession keep the last change. On a page's first save, an older change could be the one left in the cookie, so a reload brought it back. When saves overlap, their final values are now sent once more after all of them finish.
