---
governs:
  - ui
---

# ADR-216 — A measure is as narrow as its content in the static layout

**Status:** Accepted

**Corrects:** [ADR-113](./ADR-113-a-grouped-grids-column-widths-come-from-the-build.md), for the static layout only.

## Context

ADR-113 gives every column of a grouped table one width band, 200 to 600, and does
not read the widths the columns declare. It was written for the virtual layout,
where a column has a fixed width and cuts a value that does not fit.

In the static layout a column grows with its cells, so a sum needs no room kept in
advance. There the 200px floor only makes a table wide: two groups and five
measures take 1512px with the header menu, on a page that has 884. With the measures
as narrow as their content the same table needs 882.

## Decision

**In the static layout a measure starts from the `minWidth` of the column it
measures**, else from `VITE_TABLE_AGGREGATE_MIN_WIDTH`, else from the table-wide
minimum of 60, and its heading is not cut. Its maximum is the band's; a column
that starts above the band's minimum gets as much more, so it can still be resized.

**A group column keeps the band's minimum unless its column gives a number as
`width`.** It is pinned, and a pinned column has a fixed width that the offsets of
its neighbours are computed from, so it does not grow with its text.

**The virtual layout keeps ADR-113 unchanged.**

`getInitialColumnsState` marks the columns `isContentSized` in the static layout,
so everything that derives columns from the store gives the same widths: the
offsets of pinned columns, the resize handle and the width presets.

## Consequences

- A grouped static table gets narrower on upgrade. An app that wants wide sums sets
  a `minWidth` on their columns.
- The collapsed band ADR-113 fixed does not come back: the declared `maxWidth` is
  still not read, so there is always room to drag.
- A column is often drawn wider than its stored width, so a resize in this layout
  starts from the measured width of the header cell.
- A long heading makes its column wide, and the table can still scroll sideways.

## Alternatives considered

1. **Lower the band to 60 for every column.** Rejected: pinned group names and
   the amounts of the virtual layout were cut in a trial.
2. **An option to turn on, with 200px as the default.** Rejected: the room is never
   needed in this layout, and the `minWidth` of a column already asks for more.
3. **Decide it where a cell is drawn.** Rejected: the offsets of pinned columns and
   the width presets read the store and would still use 200.

## References

- [ADR-113](./ADR-113-a-grouped-grids-column-widths-come-from-the-build.md) — the band this narrows
- [#2385](https://github.com/luciocabrera/lcabrera-stack/issues/2385)
