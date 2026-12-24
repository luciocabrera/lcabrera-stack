---
'@lcabrera/ui': patch
---

The document no longer scrolls under `AppShell`. `AppDotted`, the shell's scroll area, is now `position: relative`, so an absolutely positioned descendant, such as an element styled with `accessibility.visuallyHidden`, takes the scroll area as its containing block instead of the initial containing block. Before, such an element far down the content made the document taller than the viewport, and scrolling past the end of the content then scrolled the whole shell off screen. An absolutely positioned descendant of `AppDotted` with explicit insets now resolves them against `AppDotted` and scrolls with its content; one with a positioned ancestor of its own is unaffected.

`AppBackground` now clips its content with `overflow: clip` instead of `overflow: hidden`. It looks the same, but it can no longer be scrolled programmatically, so focusing an element that overflows it, or jumping to an anchor there, leaves the shell in place.
