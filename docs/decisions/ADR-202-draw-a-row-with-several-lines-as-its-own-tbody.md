---
governs:
  - ui
---

# ADR-202 — Draw a row with several lines as its own tbody

**Status:** Accepted

**Date:** 2026-12-27

**Issue:** [#2239](https://github.com/luciocabrera/lcabrera-stack/issues/2239), [#2241](https://github.com/luciocabrera/lcabrera-stack/issues/2241)

**Relates to:** [ADR-199](ADR-199-show-static-rows-as-cards-with-one-dom-and-a-container-query.md)

## Context

A row can hold a list in some of its columns: a save and every field it changed, an order
and its products. Each item needs its values beside each other, and the row's other values
belong to all of them. As a card, the row and its items are one card.

## Options considered

1. **A list inside each cell.** The items of two cells line up only while every item takes
   the same number of lines of text, and a screen reader reads each column to its end
   before the next. Rejected.
2. **`getRowLines(row)` on the table and `renderLine(line)` on a column.** A line then has
   a type of its own, so `Table` and `TableColumn` each need another type parameter.
   Rejected.
3. **`renderLines(row)` on a column, a `<tr>` per line and a `<tbody>` per row.** Chosen.

## Decision

**A column has lines when it has `renderLines`.** It returns the values of its lines, and
needs no type beyond the row's. The longest list sets the number of lines, and the other
columns span them with `rowSpan`.

**Once a drawn column has lines, every row is a `<tbody>`, also one with a single line.**
The structure then does not change with the data, so a spanning cell stays mounted when
lines come or go and a control in it keeps the focus. The `<tbody>` is also the only
element that holds the whole row, which the stripe, the line under the row and the card
need.

**In a card the `<tbody>` is the flex box and each `<tr>` has `display: contents`.** The cells
of all the lines are then placed in one box by `order`: the spanning values, each line
under a rule, then the spanning `'full'` values. The roles are written out, as
[ADR-199](ADR-199-show-static-rows-as-cards-with-one-dom-and-a-container-query.md) does for the other table parts. The rule is the `::before` of the line's
`<tr>`, so it adds no element to the table and does not depend on which cells are empty.

**`aria-rowindex` is left out of such a table.** Every row is in the document, so a browser
counts them itself, and a number per row would not match the `<tr>` elements.

**Cells align on the baseline of their first line.** `verticalAlign='top'` does the same for
any static table. A text gets the padding that centres one line in a row of the density's
height. Other content gets a small padding, because a control is nearly as tall as the row.
The baseline keeps the two in line.

## Consequences

- Code that counts the rows of such a table counts `<tbody>` elements, not `<tr>` elements.
- A spanning cell has to be in the first `<tr>`, or `rowSpan` cannot reach the other lines.
  A spanning `'full'` value is therefore drawn after the lines in a card and read before the
  second one. The README says when that matters.
- Lines are keyed by position. State inside a line stays with the place and not with the
  item.
- The virtual layout ignores `renderLines`, because it places rows by one known height.
