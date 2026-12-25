---
governs:
  - ui
---

# ADR-180 — A group key draws through its column's cell renderer, and its readable text comes from the renderer before the drawing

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
`resolveGroupKeyDrawing` does this in `resolveGroupCellChildren`, and
`TableGroupKeyCell` draws what comes back at every level, on subtotal rows and
inside the innermost level's link. A call that is not resolved, a renderer that
returns `undefined`, and the grand total leave the cell exactly as before: the
label.

**A key bucketed by a period keeps its label.** Its `value` is the start of the
period, so a renderer would draw one date where the group is a month or a year.
`TableGroupKeyDrawnCell` reads the grouping's `periods` through its own selector
and draws the label for such a key.

**The readable text is the first non-blank of four sources, in this order.** That
text, trimmed, is the `title` and the carried copy, and the subtotal wording is
built from it.

1. **The renderer's `toText`.** `TableCellRenderer` takes an optional
   `toText({ value, row, params, formatted, locale })` returning the string its
   `render` shows. It comes first because only the renderer knows that string
   for certain: a renderer that draws a component, such as one that maps a
   stored code to a label through a prop, declares no text a reader can find.
   The built-in `badge`, `text` and `delta` renderers give one.
2. **The text the drawing declares.** `readNodeText` walks the returned node:
   strings and numbers in order, through every element's `children`, host and
   component alike. It is second because it is exact for the common renderer,
   which passes its text as `children`, and costs a renderer nothing.
3. **The column's static filter option label.** When the column's
   `filterOptionsDescriptor` is static with `labels` (ADR-179), the label for the
   stored value is the display text the column already states for its filter. It
   is third because it describes the value, not the drawing, so it can differ
   from what `render` shows.
4. **The group's label**, the string the server derived, which is what the cell
   printed before this decision.

A renderer that writes no `toText` keeps working, and a drawing that declares
no text, such as an icon labelled only by `aria-label`, falls through to the
option label and then to the group label.

**The subtotal wording is split around the group.** `splitGroupKeySubtotal`
calls the translation with a private-use character in place of the group and
splits on it. The parts before and after are drawn beside the renderer's output,
on one line, by `TableGroupKeyDrawnContent`. A translation that does not name
the group exactly once draws the readable text with no drawing.

## Consequences

A column draws the same thing in a cell and on its group rows, and the
`Translations` type does not change: `subtotal` still takes and returns a string.

The costs:

- `TableCellRenderer` gains a public member, `toText`, that a renderer drawing
  a component must write to be read exactly. Without it, and without a static
  option label, the tooltip and carried copy read the group label, which for a
  stored code is the code.
- The second source is a reading of the declared tree, not of what is painted,
  so a `toText` that disagrees with `render` is believed over the drawing.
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
- **The declared tree alone, with no `toText`.** It was this decision's first
  form. A renderer that draws a component taking its text through a prop gave
  the walk nothing, and the tooltip, the subtotal title and the carried copy
  printed the stored code while the cell showed its label.
- **A required `toText`.** Every existing renderer would have to add one, though
  the walk already reads the common case exactly.
- **The option label before the drawing.** It describes the stored value for
  the filter, and a renderer may show something else; the drawing is closer to
  what is on screen.
- **A `ReactNode` argument to the `subtotal` translation.** That changes a
  public type an application overrides, and an override written as a template
  literal would print `[object Object]`.

## References

- [ADR-132](./ADR-132-a-cells-look-is-a-call-validated-against-a-registered-renderer.md)
- [ADR-179](./ADR-179-a-static-filter-labels-its-options-with-a-map-keyed-by-value.md)
- [ADR-080](./ADR-080-a-group-key-renders-in-its-own-column.md)
- [ADR-065](./ADR-065-grouped-rows-render-a-hierarchy-column.md)
