---
governs:
  - ui
---

# ADR-208 — Page a static table by whatever scrolls around it

**Status:** Accepted

**Date:** 2026-12-29

**Issue:** [#2323](https://github.com/luciocabrera/lcabrera-stack/issues/2323)

**Relates to:** [ADR-052](ADR-052-keyset-pagination-for-infinite-scroll.md), [ADR-160](ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md), [ADR-199](ADR-199-show-static-rows-as-cards-with-one-dom-and-a-container-query.md)

## Context

Only the static layout can show rows as cards, and only the virtual one asked for
the next page. A list the server pages therefore had no cards. A static table is as
tall as its rows, so the thing that scrolls is usually the page, or a box of the
app's shell that the table does not know.

## Options considered

1. **Cards in the virtual layout.** The virtualizer needs one row height, and cards
   differ in height with their content. Rejected.
2. **A "Load more" button.** It works anywhere and asks for a click per page. The
   virtual layout has none, so one list would page in two ways. Rejected.
3. **Make `shouldFillHeight` a condition of paging.** The scroll area would be known,
   and on a phone the reader would scroll a box inside a page. Rejected.
4. **Watch the end of the rows against whatever scrolls.** Chosen.

## Decision

`TableStaticContent` renders `TablePageEnd` when there is an `onLoadMore`, and nothing
new when there is none. It observes a sentinel after the last row. With
`shouldFillHeight` the observer's root is the table's scroll area. Without it there is
no root, so every scroll box around the table counts.

It asks for no page while a new query loads. After a page that failed it stops, says so
and offers a "Retry" button.

`TableLayout` is as tall as its rows for a static table that does not fill its parent.
With the parent's height its frame shrank and cut off the rows below.

## Consequences

- Every loaded row stays in the document. A reader who scrolls through thousands of
  rows pays for all of them, and the virtual layout stays the choice for that.
- `threshold` reaches a scroll box other than the window through `scrollMargin`. A
  browser without it loads the page when the end comes into view, not before.
- What stands under such a table moves down with every page. Put nothing there that a
  reader has to reach: a control there can take the focus while it is out of view.
- The virtual layout still asks again by itself after a page that failed.

## References

- [#2319](https://github.com/luciocabrera/lcabrera-stack/issues/2319), the design this
  is a step of
