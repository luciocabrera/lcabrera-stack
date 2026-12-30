---
'@lcabrera/ui': patch
---

`Table`: what a reader enters in a quick filter before the page has hydrated is now applied. The text stayed in the box, but the rows were not filtered.

When a script fills both dates of a range in one go, as a browser test does, the second one is now applied too. Until now it was shown but did not filter.
