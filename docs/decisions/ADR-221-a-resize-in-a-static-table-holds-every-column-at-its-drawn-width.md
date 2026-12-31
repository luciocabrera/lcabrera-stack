---
governs:
  - ui
---

# ADR-221 — A resize in a static table holds every column at its drawn width

**Status:** Accepted

**Issue:** [#2420](https://github.com/luciocabrera/lcabrera-stack/issues/2420)

**Relates to:** [ADR-142](./ADR-142-a-table-given-rows-keeps-its-state-in-memory-and-the-route-level-layout-supplies-persistence.md),
[ADR-207](./ADR-207-a-reader-s-table-view-is-a-global-setting-named-by-the-app.md)

## Context

The browser lays a static table out and shares the spare room between its columns.
A stored width for one column was therefore only a wish. Beside a `width: 'fill'`
column, a pull of 40px changed the stored width and nothing on screen.

A `Table` that holds its own rows also lost its widths on a reload (ADR-142).

## Options considered

For the pull:

1. **Fix only the pulled column.** The others share what is left, so the columns
   before it move and its end does not follow the pointer. Rejected.
2. **Fix the pulled column and the ones before it.** The end follows the pointer, but
   the columns after it change width during the pull and their text wraps again.
   Rejected.
3. **Fix every column at the width it is drawn at.** Chosen.

For the saved widths:

1. **The global settings cookie.** The widths of many tables could pass the 4 KB a
   browser keeps of a cookie, and every other setting would be lost with them.
   Rejected.
2. **One cookie per table, in the form `TableLayout` writes.** Twenty tables of ten
   columns take 7.2 KB. All cookies travel in one header with every request; nginx
   refuses a line over 8 KB by default, and Node 16 KB of headers. Rejected.
3. **A cookie only for the path of the page.** The root loader reads it on the first
   page, so a reader who then follows a link would miss the widths. Rejected.
4. **One cookie for all tables, in a short form, with a ceiling.** Chosen.

## Decision

**The first pull or key press stores the drawn width of every visible column, and a
static column with a stored width has exactly that width.** Every pull then moves the
end of the column with the pointer, also beside a `fill` column.

**When every column has a stored width, an empty cell at the end of each row takes
the room they leave.** It is a pseudo-element, so it is no cell to a screen reader.
When the columns need more room than there is, the box scrolls sideways.

**A reset measures the first width.** The table is drawn once without stored widths,
measured, and painted only after that. When no other column was resized, nothing
stays stored and the columns share the table again. A double click and Enter on the
handle reset one column; "Reset Column Widths" in the column menu resets all of them.
`useResetColumnSizing` reads the stored widths and drops the result on purpose: the
handle is then drawn again after every change of a width, so the effect that measures
also runs when the column itself had no stored width.

**The last column gives the room of the settings button back as far as the button
stands beside it.** The stored widths and the width of the box say how far that is, so
the style sheet works it out (`100cqi`), and the first page of the server has it right.
The scroll box is a size container for this. While the pointer pulls the last column,
its handle stays under the pointer; it goes to the end of the column after that.

**A key that moves a handle scrolls the box to it.**

**With `resize` on, a static table always keeps the room of its sideways scroll
bar.** Otherwise the page below would jump during the pull that makes it appear. Where
it shows its rows as cards there is nothing to pull, so it keeps no such room there.
The scroll box cannot ask for its own width, so it asks for that of the box around it.

**A column that declares no `minWidth` stops at its heading.** When a resize starts,
an unseen copy of the heading, its sort sign and its buttons is measured. A column
that is drawn narrower than that already stops at its drawn width, so a pull never
starts with a jump. A declared `minWidth` always wins.

**`isResizable: true` on an `isStatic` column gives it a handle.** Unset, a static
column has none. It never gets pin, hide or move.

**`columnWidthsKey` keeps the widths of a table that holds its own rows.** They are
in the cookie `table-widths`, with a hash of each key and each width in 64ths of a
pixel. The cookie has at most 2,000 characters, about twenty tables of ten columns.
When it is full, the table changed longest ago is dropped first.

## Consequences

- After a resize a `fill` column keeps its width when the window gets wider, until the
  widths are reset.
- A resized table saves all its visible columns, not only the pulled one.
- A column that is added later has no stored width, and takes the spare room.
- Two keys can have the same hash. Two columns of one table would then share a width:
  about one table of ten columns in 37,000.
- A handle announces the drawn width and the heading's minimum from the moment it has
  the focus. Before that it announces the declared ones, which a server knows too.
- In the static layout every handle is a tab stop. The virtual layout keeps its one.
