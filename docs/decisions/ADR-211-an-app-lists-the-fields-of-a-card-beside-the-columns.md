---
governs:
  - ui
---

# ADR-211 — An app lists the fields of a card beside the columns

**Status:** Accepted

**Date:** 2026-12-29

**Issue:** [#2351](https://github.com/luciocabrera/lcabrera-stack/issues/2351)

**Amends:** [ADR-199](ADR-199-show-static-rows-as-cards-with-one-dom-and-a-container-query.md)

## Context

A card was made from the columns, and `compact` on a column said where its value
goes. An app could not give a card another order, another label, the full text of a
value the table shortens, or two values as one field.

## Options considered

1. **More keys on `compact`**: a place, an order, a label and a cell. The order of a
   card would be numbers spread over the columns, and a field that is no column would
   be a column to hide from the header, the settings, the filters and the sort list.
   Rejected.
2. **One render function for a whole card.** The app would then draw the labels, the
   roles, the actions and the empty values itself. ADR-199 rejected it, and this
   does too.
3. **A second array, `cardFields`, read as the card.** Chosen.

## Decision

**The array is the whole card, in its order.** `compact` is not read beside it. A
column that is not named is left out, as with an array of columns, and a warning in
development names it, because leaving one out by accident is easy. The `actions`
column is the exception: it stays, since a card without its actions is a loss nobody
sees in the wide table. So do the measures of a grouped table: the table makes those
columns itself, so an app has no key to name them by. They come after the fields.

**A field that only names a column is the same cell in another slot.** The one set of
rows of ADR-199 stays.

**A field with content of its own is one more cell in the row**, hidden in the wide
table. This is the exception to ADR-199, which refused to render rows twice: only the
fields an app asks for are in the document beside the cell of their column.

**An own cell stands after the cell of the field before it.** The columns keep their
order in the document, because the wide table needs it. `reading-flow` would make the
Tab key and a screen reader follow the card, but not every browser has it and StyleX
does not accept the property.

**The name of a row's actions comes from the column that heads the card.** When the
head is no column, it comes from the column that would head the card without
`cardFields`, because the package cannot read text out of a component.

**A table with `renderLines` does not read `cardFields`.** Its cards have a head per
line, and an own field would need a rule for which line it belongs to.

## Consequences

- A list without `cardFields` has the same markup as before.
- A component used as own content for a column may not set a fixed `id`, and a form
  control in it is submitted beside the one in the column's cell.
- Focus and a screen reader follow the columns. An app has to order its columns as the
  card shows them, or a listener hears a value before the name it belongs to.
- Sorting and filters stay on columns. A field without a column cannot be sorted.
