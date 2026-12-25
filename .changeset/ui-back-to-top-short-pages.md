---
'@lcabrera/ui': patch
---

`BackToTopButton` now shows at the end of a page shorter than two viewports. It shows once the end of the page is less than one viewport away and the page is scrolled past half the distance it can scroll, clamped between a quarter of a viewport and one viewport. Before, it needed a scroll of more than one viewport, so a page one and a half viewports tall never showed it, even at its end. A page that scrolls a quarter of a viewport or less never shows it. On a page three or more viewports tall it shows and hides where it did, and on a page two to three viewports tall it shows slightly earlier, from half its scroll. The threshold has no step in the page's total height, so a document whose height changes by a few pixels during a scroll does not switch the button on or off.
