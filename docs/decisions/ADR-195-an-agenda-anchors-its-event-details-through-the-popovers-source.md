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

`Agenda` takes `renderEventDetails(event, { close })`, and selecting a block
opens what it returns in a popover the agenda owns, next to that block. The
popover has to escape the grid's scroll container, follow the block when the
grid scrolls, stay inside the viewport whatever its size, move to another block
when one is selected, and hand focus back to the block when it closes.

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
  repository owner allowed that one line in case FP-0013.
- The insets place the popover's start edge at the block's end edge,
  top-aligned. `position-try-fallbacks` lists five `stylex.positionTry`
  options for when that overflows, tried in order: after the block and
  end-aligned with it, before it and top-aligned, before it and end-aligned,
  below it and centred across the viewport, and centred in the viewport, over
  the block. The last one always fits: its insets are all 0 and the popover's
  maximum sizes are the viewport less `spacing.md`, which its `auto` margins
  share out on both sides. The popover is `border-box`, so its
  padding and border are inside those maximums on a page without a box-sizing
  reset, and a popover taller than the viewport scrolls inside itself.
- The popover is as wide as its content, up to 20rem or the viewport less
  `spacing.md`, through `inline-size: max-content`. With an `auto` width it
  shrinks into the space left beside its block instead of overflowing it, so
  the browser never tries a fallback and the text is squeezed into a narrow
  column.
- Chromium tries no more than the first five fallbacks. Measured in Chromium
  161 with a popover that fits nowhere beside its block: the centred option
  works as the fifth entry of a six-entry list and is never reached as the
  sixth. So the list has five entries, the last of them the one that always
  fits, and the option above the block gave up its place to it: a popover
  that fits neither beside nor below its block opens centred over it.
- Every inset that reads the block is `max(…, anchor(…))`, with a floor of 0 in
  every browser but Firefox. Chromium judges an
  option by whether the popover fits its inset-modified containing block, and an
  `anchor()` inset is negative once the block is outside the viewport, which
  stretches that containing block past the viewport. An option that puts the
  popover off-screen next to its block then counts as fitting. The clamp keeps
  every option's containing block inside the viewport, so the options are judged
  against what can be seen. A block that is visible gives every inset a value of
  0 or more already, and the clamp changes nothing there.
- Firefox gets no clamp (#2283). It resolves an `anchor()` inset from where the
  block sits before its scroll container is scrolled, clamps that, and adds the
  scroll distance afterwards. A block that was scrolled into view then opened its
  popover off by that distance, or below or over it when no option seemed to fit.
  A sum of the two is right only without a `max()` between them. The clamp's
  floor is therefore the custom property `--agenda-details-edge`: 0 by default,
  and too low to matter under `@supports (-moz-appearance: none)`, which only
  Firefox passes. When Firefox resolves the scroll distance first, the condition
  can go; until then it does no harm there. The showcase's browser tests run in
  Chromium only, so a unit test reads the compiled floors instead. In a manual
  run in Firefox, the test that resizes the window until the block is out of view
  is the one expected to fail.
- `position-area` was measured as a replacement for the insets. It opens beside
  the block in Chromium, Firefox and WebKit, but follows a block out of the
  viewport in all three, which is what the clamp prevents in two of them.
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
- While a block's popover is open, the block is `visibility: hidden` and its
  button `visibility: visible`, so the block's `Tooltip`, which inherits from
  the block even in the top layer, cannot be seen whether a hover or a focus
  shows it. Taking the `Tooltip` away instead would mount a new button and lose
  the popover's source, and emptying it would drop the text its trigger's
  `aria-describedby` points to (#2177).
- An event for which `renderEventDetails` returns `null`, `undefined` or `false`
  opens no popover. The agenda calls the function while it renders, for the
  selected event only, and forgets the key when nothing comes back, as it does
  for a key the layout no longer holds. A popover that closes that way while it
  holds the focus gives it back to the block (#2177).
- The popover is `manual`, and the agenda closes it on Escape, on a `mousedown`
  outside it, and when its content calls the `close` it is handed as the
  second argument of `renderEventDetails`. A render function that takes only
  the event still works. Every way of closing focuses the block again.
- A click on a disabled form control outside the popover closes it too, and
  focus goes back to the block, since that control cannot take it. The browser
  sends no `mousedown` for such a click, so the shared `useClickOutside` also
  listens for `pointerdown` and acts on it only when the target is a disabled
  control. Acting on every `pointerdown` would close a popover as soon as a
  touch starts to scroll the page.
- Escape closes the popover wherever focus is on the page, through a
  `keydown` listener on the document. It leaves a key press another handler
  has already called `preventDefault()` on, and one made inside an open
  `<dialog>` that does not hold the agenda, such as a dialog opened from the
  popover's content.
- After a click outside, focus goes back to the block unless the click landed on
  a control the user can operate: a link, a button, an input, a select, a
  textarea, an editable element, or anything with a `tabIndex` of 0 or more.
  The agenda judges the element the click focuses, in a capture-phase `focusin`
  listener, before any handler of the page moves the focus on. A container or a
  header cell that takes focus with a `tabIndex` of -1 is not such a control,
  and a free slot is, because it is a button.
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
  showcase's `agenda.spec.ts` measures it in a real browser: beside a block in
  each corner of the day and the week view, written left to right and right to
  left, in a viewport 360px wide, for a popover 320px wide and 610px tall, for
  one whose text is wider than the space beside its block, and after a resize.
- A popover whose block a resize or a scroll of the grid has taken out of view
  stays inside the viewport, at the edge nearest its block, rather than beside a
  block nobody can see. In Firefox it leaves the viewport with its block, and
  Escape still closes it.
- The centred option has to stay the fifth fallback. A sixth would never be
  tried, and when no option that is tried fits, the browser keeps the base
  position beside the block, off-screen.
- `manual` gives up the browser's light dismiss, so the agenda's own handlers
  are the only thing that closes it. A popover left open while focus has moved
  elsewhere, with Tab, stays open until a click outside it, Escape or its
  content's `close`.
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
