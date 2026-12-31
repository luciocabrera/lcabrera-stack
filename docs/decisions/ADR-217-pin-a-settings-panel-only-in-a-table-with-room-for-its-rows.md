---
governs:
  - ui
---

# ADR-217 — Pin a settings panel only in a table with room for its rows

**Status:** Accepted

**Issue:** [#2430](https://github.com/luciocabrera/lcabrera-stack/issues/2430)

**Amends:** [ADR-114](./ADR-114-the-settings-panel-takes-the-shape-the-reader-gives-it.md), which let a pinned panel grow to 90% of the viewport and squash the grid beside it.

## Context

A pinned settings panel stands beside the rows and does not shrink. In a table
narrower than the panel no row was left to see, and the close button was cut off at
the right. The pin is saved, so the panel came back like that on the next visit. A
table can be narrow in a wide window too, next to a menu.

## Decision

**A table offers a pin while it is at least 46rem wide: 26rem for the panel and 20rem
for the rows.** Below that the panel has no pin button and opens as an ordinary one,
also when a pin is saved. The saved pin is not written, so it applies again when the
table is wide. This holds for the settings of the table and of a column, in both
layouts.

**The width is measured on the wrapper around the table and the panel.** Pinning does
not change that width, where it does change the width of the rows. The result is
`pinnedPanelRoom` in the meta store: the pixels a pinned panel may take, `0` without
room and unset before the first measurement. It is never saved. The selectors and the
two patches that close a panel on Accept read a pin through `isPanelPinned`, so they
cannot disagree.

**A pin that was given up comes back at 48rem.** A panel can make the page taller, a
page scrollbar then takes some of the width, and one limit for both directions could
flip the panel back and forth. The margin is wider than a scrollbar.

**A pinned panel is never wider than its room.** A width the reader saved in a wide
table is cut to what leaves 20rem of rows. The saved width stays as it was.

**Before the first measurement CSS decides.** The server does not know the width, and
renders a saved pin as pinned. Until the table is measured the row may wrap, so a panel
that does not fit moves under the table's box. Where the table has a fixed height it is
clipped there, and the rows show from the first paint.

## Consequences

- A panel that is open while its table crosses the limit changes between pinned and
  ordinary. What was staged in it is kept. As an ordinary panel it is a modal dialog,
  and takes the focus.
- A panel dragged wide in a wide table now stops where 20rem of rows are left.
- The limit uses the default width of the panel. A reader with a narrower panel gets
  no pin in a table of 44rem, although both would fit. A limit that followed the
  dragged width would turn the panel into a dialog in the middle of a drag.
- `SidePanel` is unchanged outside tables. `SidePanelHeaderToolbar` shows no pin button
  without `onTogglePin`.

## Alternatives considered

1. **A media query, or the viewport width.** Rejected: a table beside a menu is narrow
   in a wide window.
2. **A container query alone.** Rejected: whether the panel is a dialog and whether it
   has a pin button are not styles. A size container on the static wrapper would also
   take away its content width, and a table in a shrink-to-fit parent would collapse.
3. **The panel under the rows when it does not fit.** Rejected: it works only in a
   table as tall as its rows, and puts the panel far from the button that opened it.
4. **Clear the saved pin in a narrow table.** Rejected: one visit on a phone would undo
   the choice for the desktop.

## References

- [ADR-114](./ADR-114-the-settings-panel-takes-the-shape-the-reader-gives-it.md) — the saved width and the panel's own band
- [ADR-160](./ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md) — the frame that carries the focus ring
