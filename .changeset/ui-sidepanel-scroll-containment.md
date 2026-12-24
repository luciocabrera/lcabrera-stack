---
'@lcabrera/ui': patch
---

A dialog `SidePanel` now keeps the page behind it from scrolling. The dialog sets `overscroll-behavior: contain`, and its `::backdrop` sets `overflow: hidden` and `overscroll-behavior: contain`, as `Modal` already did. Wheeling over the backdrop, or past the end of `SidePanelBody`, no longer scrolls the page. Safari does not yet apply `overscroll-behavior` to a scroll container with nothing to scroll, so there the scroll still reaches the page.

The dialog's height is now `100dvh` instead of `100vh`, so on a mobile browser whose toolbar shrinks the viewport, the bottom of the panel is no longer hidden under the toolbar. A pinned `SidePanel` is unchanged: it keeps `height: 100%` and leaves the scroll chain alone.
