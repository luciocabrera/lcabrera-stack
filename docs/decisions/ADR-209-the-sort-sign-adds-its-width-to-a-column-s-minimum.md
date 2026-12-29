---
governs:
  - ui
---

# ADR-209 — The sort sign adds its width to a column's minimum

**Status:** Accepted

**Date:** 2026-12-29

**Issue:** [#2332](https://github.com/luciocabrera/lcabrera-stack/issues/2332)

**Relates to:** [ADR-011](ADR-011-grid-interaction-architecture.md)

## Context

A sortable header shows a sign after its label. In the virtual layout a column starts
at its `minWidth`, so the sign would take its width from a label that is often already
cut. The width of a virtual or pinned column is a number that the header cell, the body
cells, the header band, the resize handle and the sticky offsets of pinned columns all
have to agree on. The column menu is a prop of the `Table`, and the store that holds
the offsets sits above it and does not know the prop.

A static column takes its width from its body cells, and its label is kept out of that
width. A larger minimum gives such a column nothing when its cells are already wider
than the minimum, so the sign would still take its room from the label.

## Options considered

1. **Let the label give up the width.** Every header at its minimum would show less of
   its label than before. Rejected.
2. **Draw the sign over the padding or the menu button.** It takes no width, but part
   of the sign would open the menu, or the button would become a smaller target.
   Rejected.
3. **Add the width to the minimum in the store.** The store would need a copy of a prop
   it cannot see on the first render. Rejected.
4. **Leave the neutral sign out where it does not fit.** A label that was whole would
   be cut when the column is sorted, and the headers of one table would differ.
   Rejected.
5. **Add the width where the table is drawn, in both layouts.** Chosen.

## Decision

`withSortSignRoom` raises the minimum of a column that shows a sign, a declared
`minWidth` included, and never past its `maxWidth`. The header cell, the body rows, the
header band and the resize handle use the raised column. `useGetPinnedColumnOffsets`
and `useGetPinnedColumnInfo` return offsets computed from it, and the store keeps the
offsets without it. A stored size below the minimum is drawn at the minimum.

In the static layout the body cells of such a column also ask for the width of the sign,
as extra inline padding on the side away from their content: at the end of a cell
aligned to the start, at the start of one aligned to the end, and half on each side of a
centred one. The content keeps its distance to the edge it is aligned to. Every cell of
the column has the padding, group rows and placeholder rows included. Three cases do
not have it: a card, where there is no header, a pinned column, whose width is a number
that has the room already, and a column with a `maxWidth`, where the padding would cut
the cell instead of the label.

With the column menu on, every sortable column has the room, sorted or not, so sorting
never changes a width. With the menu off, only a sorted column has it.

A press on a label gives the same sort as the column menu, so `sortMode` alone decides
whether it adds a column or replaces the sort. With two or more sorted columns the
number of the column's place is drawn inside the room of the sign, beside a narrower
triangle, so a second sorted column changes no width.

`features.sortSign` turns the signs, the numbers and the room off together. It is on by
default in both layouts, unlike the other features, because it shows a state the table
already has and offers no control.

## Consequences

- A table with the column menu on is wider by one sign for each sortable column that
  stood at its minimum.
- A column whose `maxWidth` leaves no room keeps its width, and its label gives way.
- A static table with the column menu on asks for one sign more for each sortable column.
  A table wider than its container scrolls and its labels keep their length. A table
  that is stretched to fill its container keeps its width, so the signs use spare width
  that the browser shared out before, and a label that was whole only because of it can
  be cut. `shouldFitLabel` keeps such a label whole.
- Code that reads `pinnedColumnOffsets` from the store directly gets offsets without
  the room. Read them through the two selectors.
