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
match another size container around the table or inside a cell. StyleX
compiles the condition ahead of time, so the width is one of a fixed list, `compactBelow`, and
not any length.

**One condition serves every width.** It reads `width < 16em`, and an `em` in a
container condition is the font size of the container. The scroll box takes a font size of
a sixteenth of the chosen width, and the table and the sort control inside it go back to
`1rem`. A container name per width would need each narrow declaration once per width, in the
source and in the CSS. The font sizes are whole pixels at the default root size, because
a rounded one moves the switch by a pixel in Chromium.

**A column says where it goes with `compact`, which is data.** A render function per card
would be a second description of the row.

**The label of a field is text in the cell.** In a card the column headers are not
displayed, so assistive technology has no header to announce with a cell, and the label
has to be in the reading order. In the wide layout the label has `display: none`, so the
header stays the only name. Generated content would put the same words in the reading
order but could not be found on the page or translated by the browser.

The label of a `'full'` value stays in the reading order and is hidden from sight only. The
label of a tick box is hidden from assistive technology, because the box is named after
the column already.

**A field with nothing to show is left out of the card.** A wide table needs the empty
cell to keep its columns, and a card does not. The package decides from the content it
resolved, so it cannot see that an element of the app renders nothing. It does look inside
its own text element and its own tick box: a tick box drawn for an empty value would read
as "no", which the row does not say.

**The first line is aligned from the top.** Each part of it is at least as tall as a small
button and centres what it holds. Baseline alignment put a badge at the foot of a picture
beside the title, and centring the line put it halfway down a title of several lines.

**The roles are written out.** A browser drops the implicit role of a table part whose
`display` changes. The same roles are stated in both layouts, because markup cannot
depend on a container query.

**The sort control needs the column menu.** `columnMenu` is what lets a reader sort a
static table, and a card offers no more than the table does. Picking a
column replaces the sort, since one list cannot show several keys. The direction button
changes the first key and leaves the others alone in a table that sorts by several.

## Consequences

- Size containment gives the scroll box no width of its own from its content. A table
  with the option takes its parent's width.
- The frame around the table and its title bar are outside the container, so they look the
  same in both layouts.
- Focus follows the column order, while a card moves the title and the actions to its
  first line. A `'title'` column with a link belongs before the fields.
