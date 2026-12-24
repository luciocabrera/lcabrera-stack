---
governs:
  - ui
---

# ADR-179 — A group key draws through its column's cell renderer, and its readable text is the text the drawing declares

**Status:** Accepted

- **Date:** 2026-12-24
- **Issue:** #2013, group rows draw a grouped column through its cell renderer
- **Extends:** [ADR-132](./ADR-132-a-cells-look-is-a-call-validated-against-a-registered-renderer.md), which resolves a body cell's `cell` call, and [ADR-080](./ADR-080-a-group-key-renders-in-its-own-column.md), which puts a group key in its own column

## Context

ADR-132 resolves a cell in this order: the structural group cell, `render`, the
`cell` call, the `dataType` default. A group row's key cell is the first of
those, so it never reached the call. It printed the group's `label`, the string
the server derives from the stored value. A column whose renderer draws a label
for each stored code therefore said one thing in its cells and another on its
group rows.

The key cell needs the value as a string in three places: the `title` that shows
a clipped key in full, the visually hidden copy a screen reader hears for a level
repeated from the row above (ADR-080), and the subtotal wording, which the
`grouping.subtotal` translation builds from a string. A renderer returns a
`ReactNode`, which none of the three can hold.

## Decision

**A group key runs its column's resolved `cell` call** on the key's `value`, with
the group row as `row`, through the same `renderTableCellCall` a body cell uses.
`resolveGroupKeyCallContent` does this in `resolveGroupCellChildren`, and
`TableGroupKeyCell` draws what comes back at every level, on subtotal rows and
inside the innermost level's link. A call that is not resolved, a renderer that
returns `undefined`, and the grand total leave the cell exactly as before: the
label.

**A key bucketed by a period keeps its label.** Its `value` is the start of the
period, so a renderer would draw one date where the group is a month or a year.
`TableGroupKeyDrawnCell` reads the grouping's `periods` through its own selector
and draws the label for such a key.

**The readable text is the text the drawing declares.** `readNodeText` walks the
returned node: strings and numbers in order, through every element's `children`,
host and component alike. That text, trimmed, is the `title` and the carried
copy, and the subtotal wording is built from it. When the walk finds no text, as
with an icon labelled only by `aria-label` or a component that takes its text
through another prop, both fall back to the label.

**The subtotal wording is split around the group.** `splitGroupKeySubtotal`
calls the translation with a private-use character in place of the group and
splits on it. The parts before and after are drawn beside the renderer's output,
on one line, by `TableGroupKeyDrawnContent`. A translation that does not name
the group exactly once draws the readable text with no drawing.

## Consequences

A column draws the same thing in a cell and on its group rows, and the
`Translations` type does not change: `subtotal` still takes and returns a string.

The costs:

- The readable text is a reading of the declared tree, not of what is painted. A
  component that renders text it was not given as `children` is invisible to
  it, and the tooltip and carried copy fall back to the stored value's label for
  that column. A renderer can avoid this by passing its text as `children`.
- A renderer now runs for group rows, where `row` is the group row. A renderer
  that reads other fields of `row` finds none there and must handle that.
- The key cell gained three private delegates and reads `periods` from the
  grouping store, which the label path never needed.

## Alternatives considered

- **The label as the readable text, always.** The title and carried copy would
  read the stored code while the cell shows the drawn label, so a screen reader
  would hear a different value from the one on screen.
- **The painted text, read from the DOM after mount.** It needs an effect and a
  second render, it is empty in the server HTML, and the carried copy has no
  painted node to read from, because a carried cell is blank on screen.
- **A `text` function on `TableCellRenderer`.** It would be exact, and it would
  add a member to a public type that every renderer must learn about, for a
  string the drawing already declares in the common case. It remains open if the
  fallback proves too coarse.
- **A `ReactNode` argument to the `subtotal` translation.** That changes a
  public type an application overrides, and an override written as a template
  literal would print `[object Object]`.

## References

- [ADR-132](./ADR-132-a-cells-look-is-a-call-validated-against-a-registered-renderer.md)
- [ADR-080](./ADR-080-a-group-key-renders-in-its-own-column.md)
- [ADR-065](./ADR-065-grouped-rows-render-a-hierarchy-column.md)
