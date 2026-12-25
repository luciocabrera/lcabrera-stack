---
'@lcabrera/ui': patch
---

`BackToTopButton` now shows at the end of a page shorter than two viewports. It shows once the end of the page is less than one viewport away and the page is scrolled further than the smaller of one viewport and half the distance it can scroll. Before, it needed a scroll of more than one viewport, so a page one and a half viewports tall never showed it, even at its end. A page that scrolls less than half a viewport never shows it. On a page three or more viewports tall it shows and hides where it did.
