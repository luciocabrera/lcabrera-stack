---
governs:
  - ui
---

# ADR-208 — The sort sign adds its width to a column's minimum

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

## Options considered

1. **Let the label give up the width.** Every header at its minimum would show less of
   its label than before. Rejected.
2. **Draw the sign over the padding or the menu button.** It takes no width, but part
   of the sign would open the menu, or the button would become a smaller target.
   Rejected.
3. **Add the width to the minimum in the store.** The store would need a copy of a prop
   it cannot see on the first render. Rejected.
4. **Add the width where the table is drawn.** Chosen.

## Decision

`withSortSignRoom` raises the minimum of a column that shows a sign, a declared
`minWidth` included, and never past its `maxWidth`. The header cell, the body rows, the
header band and the resize handle use the raised column. `useGetPinnedColumnOffsets`
and `useGetPinnedColumnInfo` return offsets computed from it, and the store keeps the
offsets without it. A stored size below the minimum is drawn at the minimum.

With the column menu on, every sortable column has the room, sorted or not, so sorting
never changes a width. With the menu off, only a sorted column has it.

## Consequences

- A table with the column menu on is wider by one sign for each sortable column that
  stood at its minimum.
- A column whose `maxWidth` leaves no room keeps its width, and its label gives way.
- A static column wider than its minimum takes its width from its cells, not from its
  header, so there the sign takes its room from the label. `shouldFitLabel` keeps such
  a label whole.
- Code that reads `pinnedColumnOffsets` from the store directly gets offsets without
  the room. Read them through the two selectors.
