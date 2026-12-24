---
'@lcabrera/ui': minor
---

A header band for a page whose document scrolls, outside `AppShell`, that stays at the top of the viewport and becomes compact over the first 120px of scroll, with no script. It ships as `stickyHeaderStyles` from the new subpath `@lcabrera/ui/design-system/tokens/stickyHeader.stylex`, one hook per element: `root` (or `rootWithSecondaryRow`) for `<html>`, `container` for the band's parent, `band`, `row`, `title`, `control`, `foldOnCompact` for an optional secondary row, and `skipLink`. The band's background and shadow go from transparent to a translucent fill with a shadow line. The row, the title and the controls get smaller, and on a phone the secondary row folds away. The sizes change only under `prefers-reduced-motion: no-preference`; the colours change under Reduce Motion too. A browser without scroll-driven animations animates nothing and shows the band sticky at its full size with the compact colours. `root` pads anchor jumps and focus scrolling below the band. The animated hooks follow the document's own scroll, and each is an array of two styles that `stylex.props` takes as it is.

`AppDocument` takes `customStylex`, which styles its `<html>` element. Without it the markup is unchanged.
