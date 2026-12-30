---
'@lcabrera/ui': minor
---

In a grouped static `Table`, a sum or count is as wide as its values and its heading instead of at least 200px, and never narrower than the `minWidth` of the column it measures; raise that `minWidth` for wider sums. A group column takes a number given as its `width`, where it was always 200px before. The heading of a sum or count is no longer cut there, also when its column sets `shouldFitLabel: false`. The virtual layout does not change.
