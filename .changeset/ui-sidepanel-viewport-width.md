---
'@lcabrera/ui': patch
---

A dialog `SidePanel` no longer extends past the viewport. On a screen narrower than its `size` preset, or than a resized width, the panel takes the full viewport width instead of cutting off its leading edge, and that includes the 320px floor of a resized width on a screen narrower than 320px. The dialog's border box is now capped at `max-width: 100%` with `box-sizing: border-box`. On a wider screen every preset paints at the same width as before. Without the package's CSS reset the panel's 1px border used to sit outside the preset's width, so the panel is now 1px narrower there. A pinned panel is unchanged.
