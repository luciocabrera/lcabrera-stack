---
governs:
  - ui
---

# ADR-199 — Show static rows as cards with one DOM and a container query

**Status:** Accepted

**Date:** 2026-12-27

**Issue:** [#2211](https://github.com/luciocabrera/lcabrera-stack/issues/2211)

**Relates to:** [ADR-146](ADR-146-build-application-ui-from-the-component-library.md) (b), [ADR-160](ADR-160-a-static-table-may-fill-its-parent-and-scroll-under-its-header.md)

## Context

A static table wider than its container scrolls sideways. On a phone that hides most
of each row, and a list of cards reads better. The same rows must stay a table where
there is room for one.

## Options considered

1. **A second component for cards.** Each screen would then pick between two components
   and keep their columns, sorting, empty and loading states in step. Rejected.
2. **Render the rows twice and hide one copy.** Every link, control and `id` in a cell
   would be in the document twice. Rejected.
3. **Measure the width in script and render one or the other.** The server does not know
   the width, so the first paint would be wrong on one of them. Rejected.
4. **One set of rows, restyled by a container query.** Chosen.

## Decision

**`compactLayout='cards'` is opt-in and static only.** The virtual layout places rows by a
known height, which a card does not have.

**The container is the table's own scroll box, and it has a name.** A named query cannot
match another size container around the table or inside a cell. The breakpoint is fixed
at 40rem and is not a prop: StyleX compiles the condition ahead of time.

**A column says where it goes with `compact`, which is data.** A render function per card
would be a second description of the row.

**The label of a field is text in the cell.** In a card the column headers are not
displayed, so assistive technology has no header to announce with a cell, and the label
has to be in the reading order. In the wide layout the label has `display: none`, so the
header stays the only name. Generated content would put the same words in the reading
order but could not be found on the page or translated by the browser.

**The roles are written out.** A browser drops the implicit role of a table part whose
`display` changes. The same roles are stated in both layouts, because markup cannot
depend on a container query.

**The sort control needs the column menu.** `columnMenu` is what lets a reader sort a
static table, so without it a card must not offer more than the table does. Picking a
column replaces the sort, since one list cannot show several keys. The direction button
changes the first key and leaves the others alone in a table that sorts by several.

## Consequences

- Size containment gives the scroll box no width of its own from its content. A table
  with the option takes its parent's width.
- The frame around the table and its title bar are outside the container, so they look the
  same in both layouts.
- Focus follows the column order, while a card moves the title and the actions to its
  first line. A `'title'` column with a link belongs before the fields.
