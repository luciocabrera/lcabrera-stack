---
governs:
  - ui
---

# ADR-219 — A reader chooses the filters in the bar of a table

**Status:** Accepted

- **Date:** 2026-12-30
- **Issue:** #2411
- **Follows:** [ADR-214](./ADR-214-a-table-s-choices-live-in-its-settings-with-a-menu-on-request.md), which put a reader's choices for one table in its settings

## Context

`quickFilters` is the app's choice of the controls above the rows. People who work
with the same list filter it by different things, and the bar was the same for all
of them.

## Options considered

1. **A switch in the list of columns.** The bar would follow the order of the
   columns, and a hidden column that is only searched would have no obvious row.
2. **A part of its own in the tab "Filters".** Chosen. The bar has its own order.

For where the choice is kept:

1. **A slice beside the column order.** That slice needs a `persistenceKey` and
   goes through the batch update that also decides whether to load the rows again.
2. **The choices of ADR-214.** Chosen. They are kept per table, are in the first
   server render, and never load rows.

## Decision

**1. The choice is a list of columns in `tableDisplay.quickFilters`,** under the
same key as the other choices of a table. A table in which the reader chose
nothing, or chose what the app declares, has no entry, so it follows the app when
the app changes its bar. A filter the app adds later is off for a reader who has a
choice of their own.

**2. The first search box stays, in first place.** That holds before the reader
chooses too, so the bar and the list in the settings have one order. Where the
reader cannot choose, the bar keeps the app's order. `isAlwaysShown` keeps others.
They are not in the saved list, so an app can change them later. The settings show
them with a lock. The API does not say "locked", because `lockedFilters` already
means a filter the reader cannot remove from the query.

**3. Every column with a control can be in the bar,** not only the ones the app
declared.

**4. It is on wherever it can be saved and reached.** `canChooseQuickFilters`
turns it off for a table or an app, and then a saved choice is not read: a reader
who cannot change the bar could not undo it either.

**5. The list is the one the columns use.** `DraggableList` got the buttons up and
down, so every list that is ordered by dragging has them. A button moves a row to
the nearest place a drop would allow. It stays focusable at the end of the list, with
`aria-disabled`, so the focus is not lost there.

## Consequences

A table without `viewSwitchKey` or `persistenceKey` offers no choice, because there
is no name to save it under.

`resolveQuickFilterBar` is the one answer to what is in the bar. The bar, the chips
and the empty state read it through `useQuickFilterBar`. Reading `quickFilters`
elsewhere gives the app's bar, not the reader's.

## References

- #2411, with the drawing the repository owner approved
- #2319, the bar in a narrow space
