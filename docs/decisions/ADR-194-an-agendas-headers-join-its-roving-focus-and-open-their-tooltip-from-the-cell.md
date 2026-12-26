---
governs:
  - ui
---

# ADR-194 — An agenda's headers join its roving focus and open their tooltip from the cell

**Status:** Accepted

**Date:** 2026-12-26

**Issue:** [#2093](https://github.com/luciocabrera/lcabrera-stack/issues/2093)

**Relates to:** [ADR-002](ADR-002-css-anchor-positioning-tooltip.md),
[ADR-195](ADR-195-an-agenda-anchors-its-event-details-through-the-popovers-source.md)

## Context

An `Agenda` cuts a day or resource header that is too long for its column, and
the cut header has to show its whole text in a tooltip on hover and on focus.
The grid has one roving tab stop. Its keyboard model walked the free slots and
the events of each column and nothing else, so no header could take focus.

The first version wrapped the cut text in `Tooltip`. Its trigger gives a child
that is not a native control `role="button"` and `tabIndex={0}`, which is right
for a standalone tooltip and wrong in a grid: a cut header was announced as a
button that did nothing, it added a second tab stop to a grid that has one, and
the tab order changed as columns were resized.

A focusable header also has to keep its own meaning. A `th` is a column header
whether it is cut or not. The tooltip repeats the header's text, so naming the
header through `aria-describedby` would read the same words twice, and so would
the tooltip's text, which sits inside the `th` and becomes part of its name
whenever it is shown.

## Options considered

1. **Give the header tooltip the trigger's own focus, with no button role.**
   Rejected: the focused element would be a generic span inside the header
   instead of the header, and it would still add a tab stop the grid does not
   own.
2. **Show cut headers on hover only.** Rejected: a keyboard user could not
   read a cut header at all.
3. **Make the headers grid targets and let the cell open the tooltip.** Chosen.

## Decision

- The layout lists the headers: each day header with the first column it
  covers and its span, and each resource header with its column. A header's
  key starts with `head/`, so it never matches a slot or block key.
- Every header is a target of the roving focus whenever the grid has a slot or
  an event, cut or not, so the keyboard model does not change as columns
  resize. A header has `tabIndex={-1}` unless it holds the stop, and the first
  stop is still the first slot or event.
- Up from a column's first target moves to its resource header and from there
  to its day header. Down from a resource header moves to its column's first
  target. Down from a day header moves to the resource header of the column
  last focused, clamped to the columns that day covers, and to its first
  resource when nothing was focused before. Left and Right move along a header
  row. `resolveAgendaHeaderMove` picks the move by what has focus, and
  `resolveAgendaHeaderMoveFromTarget`, `resolveAgendaHeaderMoveFromDay` and
  `resolveAgendaHeaderMoveFromResource` each hold one, so the day-boundary
  clamp and span scan are tested on their own. The moves between slots and
  events are unchanged and stay in `resolveAgendaFocusMove`.
- In a grid where nothing can be selected, the headers are targets only while
  one of them is cut, and the stop is then on the first cut header, day
  headers before resource headers. With nothing cut, that grid has no role, no
  stop and no target, as before.
- The grid holds the set of cut header keys, which each header reports from its
  own measurement, because the stop of a grid where nothing can be selected
  depends on all of them.
- The measurement runs when the header's text appears and when its box changes
  size, and a new label in the same column changes neither. `AgendaHeaderText`
  is therefore keyed by the text inside the `th`: a header renamed under the
  same id is measured again, and the `th` stays, with the focus it may hold.
- The `th` is the focused element. Enter and Space have no handler on it.
- `Tooltip` takes `isOpen`. While it is set the trigger gets no role, no tab
  stop, no key handling and no `aria-describedby`, the tooltip content is
  `aria-hidden`, and the tooltip shows while `isOpen` is true or while it is
  hovered. An effect runs the show the pointer uses when `isOpen` turns true,
  so the arrow is measured, and the hide the pointer uses when it turns false,
  so the tooltip fades. A hover that ends while `isOpen` is true clears the
  hover state and leaves the popover shown. A tooltip that has left the
  document is left alone. A header passes `isOpen` while it has focus.
- Hover and `isOpen` reach one popover in either order, and the first browsers
  to ship popovers throw `InvalidStateError` on `showPopover()` while it shows
  and on `hidePopover()` while it does not. `Tooltip` therefore shows its
  popover only when it last hid it, hides it only when it last showed it, and
  clears a pending hide before it schedules another. It keeps that record
  itself rather than reading `:popover-open`: the popover is `manual`, so
  nothing but `Tooltip` shows or hides it while it is in the document.

## Consequences

- `Tooltip` has a second mode, so its trigger and content each take one more
  optional prop. A tooltip without `isOpen` renders as before. The one change
  it sees is that hover and focus together no longer show or hide its popover
  twice, which the first browsers to ship popovers threw on.
- `isOpen` assumes the container is already named by the tooltip's text, which
  is why the content is hidden from assistive technology. A container that
  needs the tooltip read as a description cannot use it.
- A cut header is not known to be cut until its first measurement, which runs
  after it first renders, so until then it shows no tooltip and, in a grid
  where nothing can be selected, cannot be reached by keyboard.
- Escape does not hide a header's tooltip, as it does not hide an event's; the
  tooltip goes away when the header loses focus.
- A header that unmounts while it is cut, as when the date changes, leaves its
  key in the grid's set. The set grows only with the headers ever shown, and
  nothing reads a key that is not in the current layout.
- Up from a column's first target used to be left to the browser. It now moves
  focus, so a page that relied on that key to scroll no longer does from there.

## References

- [#2093](https://github.com/luciocabrera/lcabrera-stack/issues/2093)
- [ADR-002](ADR-002-css-anchor-positioning-tooltip.md)
- [WAI-ARIA grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)
