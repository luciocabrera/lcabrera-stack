---
governs:
  - ui
---

# ADR-195 — An agenda anchors its event details through the popover's source

**Status:** Accepted

**Date:** 2026-12-26

**Issue:** [#2093](https://github.com/luciocabrera/lcabrera-stack/issues/2093)

**Relates to:** [ADR-002](ADR-002-css-anchor-positioning-tooltip.md),
[ADR-189](ADR-189-an-agenda-groups-a-week-by-day-and-draws-wall-clock-rows-in-one-time-zone.md)

## Context

`Agenda` takes `renderEventDetails(event)`, and selecting a block opens what it
returns in a popover the agenda owns, next to that block. The popover has to
escape the grid's scroll container, follow the block when the grid scrolls,
move to another block when one is selected, and hand focus back to the block
when it closes.

The package already places overlays two ways. `Tooltip` uses the Popover API
for the top layer and CSS anchor positioning for the geometry (ADR-002): its
trigger carries an `anchor-name` and the tooltip a `position-anchor`. The
private `TableActionsPopover` and `VirtualSelectDropdown` measure the trigger
and write fixed coordinates, kept current by resize and intersection observers.

Naming an anchor the way `Tooltip` does needs `anchor-name` and
`position-anchor` in a StyleX style. The `@stylexjs/valid-styles` lint rule
does not know those properties, so every use of them is an inline suppression,
and the package takes none it can avoid. The same rule does accept
`stylex.positionTry`, a `position-try-fallbacks` built from it, and the
`anchor()` function in an inset.

## Options considered

1. **Name the anchor as `Tooltip` does.** Rejected: each block and the popover
   would carry an `anchor-name` or `position-anchor` style, two suppressions in
   a public package and a unique name per opened block, where the source needs
   one suppression and no name.
2. **Measure the block and write fixed coordinates, as `TableActionsPopover`
   does.** Rejected: it repeats the observer and repositioning loop for every
   scroll and resize, where the browser already tracks an anchor through its
   scroll containers.
3. **Show the popover with the block as its source.** Chosen.

## Decision

- The details are a `<dialog popover="manual">`, rendered after the table and
  outside it, and shown with `showPopover({ source })`, the source being the
  block's button. The Popover API makes the source the popover's implicit
  anchor, and `position-anchor: auto` on the popover selects it, so `anchor()`
  in the popover's insets resolves against the block with no anchor name. The
  declaration is required: the initial value, `normal`, uses the implicit anchor
  only together with `position-area`, and without it every popover opens in the
  top-left corner of the viewport. The lint rule rejects the property, and the
  repository owner allowed that one line in case FP-0013. The insets place the popover's start edge at the block's end edge,
  top-aligned, and `position-try-fallbacks` lists three `stylex.positionTry`
  options for when that overflows: before the block, below it, above it.
- Selecting another block moves the popover to it. A click there closes the
  popover on its `mousedown` and opens it again on the click; a selection with
  no click outside, such as Enter on another block, hides the same dialog and
  shows it again with that block as its source.
- The agenda keeps the key of the opened block, not the block or its element.
  Each layout looks the key up again, so new `events` that keep the event's
  `id` on the same day and resource show the event as it is now, and a layout
  without the key closes the popover and forgets it, so it does not open again
  when the block comes back. The block whose key is open hands its button to
  the agenda through a ref, and the popover is shown again with that button as
  its source whenever the button is a new element, as it is when the event
  moves to another slot.
- The popover is `manual`, and the agenda closes it on Escape and on a
  `mousedown` outside it. On close it focuses the block again. After a click
  outside, it checks once more on the next task: if the click left focus on
  nothing, the block takes it back, and if the click focused another control,
  the focus stays there.
- The positioning, the focus and the dismissal live in the private
  `AgendaEventDetails`. Nothing is promoted out of `Tooltip` or the Table, and
  no new public component is added.

## Consequences

- The popover is placed by a browser that supports CSS anchor positioning and
  the `source` option of `showPopover`, the same floor ADR-002 accepted for
  `Tooltip`. Where `anchor()` is not supported, the start insets are dropped and
  the popover shows in the top-left corner of the viewport, away from its block
  but still readable, focusable and closed by Escape.
- jsdom has no layout, so no unit test can see where the popover opens. The
  showcase's `agenda.spec.ts` measures it in a real browser, in the day and the
  week view.
- `manual` gives up the browser's light dismiss, so the agenda's own handlers
  are the only thing that closes it. A popover left open while focus has moved
  elsewhere stays open until a click outside it or Escape inside it.
- A click on the block that opened the popover counts as a click outside it:
  the `mousedown` closes it and the click opens it again.
- The dialog is display-none in a test DOM with no Popover API until a stub of
  `showPopover` makes it displayed, so a test that checks where focus went has
  to give its stub that effect, as the agenda's own tests do.

## Alternatives considered

- **`popover="auto"` and its light dismiss.** Rejected: a light dismiss on a
  click outside does not give focus back to the opener, and the agenda would
  have to mirror the browser's open state to keep the dialog mounted and named.
- **`dialog.show()` without the Popover API.** Rejected: a dialog shown in place
  is clipped by the grid's scroll container and has no implicit anchor.
- **`onSelectEvent(event, { element })` and no owned popover.** Rejected in
  #2093 itself: every application would build the same positioning, focus and
  dismissal.

## References

- [#2093](https://github.com/luciocabrera/lcabrera-stack/issues/2093)
- [ADR-002](ADR-002-css-anchor-positioning-tooltip.md)
- [`showPopover()` and its `source` option](https://developer.mozilla.org/docs/Web/API/HTMLElement/showPopover)
- [`position-anchor`](https://developer.mozilla.org/docs/Web/CSS/position-anchor)
- [`position-try-fallbacks`](https://developer.mozilla.org/docs/Web/CSS/position-try-fallbacks)
