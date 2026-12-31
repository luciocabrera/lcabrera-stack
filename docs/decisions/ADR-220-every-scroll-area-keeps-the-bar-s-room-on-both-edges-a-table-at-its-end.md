---
governs:
  - ui
---

# ADR-220 — Every scroll area keeps the bar's room on both edges, a table at its end

**Status:** Accepted

- **Date:** 2026-12-30
- **Issues:** #2394, #2405
- **Changes:** ADR-181, the part about the gutter of a form's scroll area

## Context

Some scroll areas of `@lcabrera/ui` got narrower when a scroll bar appeared, and
others kept the bar's room at the end edge only, so their content was off
centre. The owner asked for the same room on both sides in every scroll area,
and in a table for room on the right side only.

A form has to stay lined up with its tab strip and its footer, which do not
scroll. Room inside the field list moves the fields off that line. ADR-181
therefore kept no room until the fields overflowed, and moved them once then.

## Options considered

1. **Room inside the list on both edges.** Rejected: the fields end a bar's
   width before the footer on each side.
2. **The same room around the strip and the footer.** Rejected: on a page that
   scrolls by itself, a form would start a bar's width after the heading above
   it.
3. **Room outside the list's edge, in the padding of its host.** Chosen.

## Decision

- `design-system/tokens/scrollRoom.stylex.ts` holds the styles. An area that
  scrolls up and down uses `bothEdges`. Tables and other framed grids with their
  own header, such as the agenda, use `endEdge`: room before their first column
  would cut it loose from the frame. A table that grows with the page has no
  room.
- The box that scrolls holds the room, once. `SidePanelBody` takes
  `hasScrollRoom={false}` where its content scrolls itself, and `AppDotted`
  holds room only with `hasScrollRoom`, which `AppShell` sets.
- Where the content has padding, the room comes out of that padding, so nothing
  gets narrower: the settings panels, the navigation menu, the options of a
  list.
- The scroll area of a form measures its bar with `useScrollBarWidth` once it
  overflows, and moves both edges out by that width.

## Consequences

- A host with a fixed height needs `spacing.xxs` plus a bar's width of inline
  padding around a form.
- The first bar in a form shows for one frame before its width is known.
- Bars that take no room change nothing: every value is measured, none assumes
  15px.
- At the compact density, a menu whose bar is wider than its 8px of padding
  starts its links up to 3px (thin bar) after the footer.
- Areas that scroll sideways only keep no room.
- A table changes to cards at a slightly wider box where bars take room. Its box
  is the container that `compactBelow` and the 30rem of the view switch
  measure, and a gutter is not part of what a container query measures. With
  `shouldFillHeight` the box is a bar smaller from the start; before, only
  once its rows overflowed, so the layout could change with the number of
  rows. Inside `AppShell` every table has a bar's width less on a page that
  scrolls, and twice that on one that does not, because the page now keeps
  room on both sides: in the showcase, which scrolls, a window of 560px gives
  a table 476px instead of 486px.

## References

- #2394, #2405, #2390, #1982
- [ADR-181](./ADR-181-a-form-s-root-tab-panels-share-the-strip-s-edges-through-a-private-tabs-context.md)
