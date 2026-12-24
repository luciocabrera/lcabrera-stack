---
governs:
  - ui
---

# ADR-174 — A back-to-top button passes its own scroll behaviour, follows the document's scroller, and stays shown while focused

**Status:** Accepted

## Context

`BackToTopButton` scrolls a page to the top and shows only near the end of a
long page. Three choices shape it, and each has an alternative that looks just
as reasonable.

A smooth scroll that respects Reduce Motion can come from two places. The
component can pass `behavior` to `scrollTo`, or it can call `scrollTo({ top: 0 })`
and leave the choice to a `scroll-behavior` on the root element. The package's
CSS reset sets no `scroll-behavior` on the root.

The scroller can be the document, or a box that scrolls inside it. `AppShell`
scrolls its routed content inside `AppDotted`, so a button that reads `window`
never sees that box move.

A button that hides at the top of the page can hold focus at that moment. A
reader who focuses it and then presses Home or Page Up scrolls the page behind
it. If the button then gets `visibility: hidden`, focus falls to `<body>`.

## Options considered

1. **Leave the scroll behaviour to the root's `scroll-behavior`.** Rejected.
   The package would depend on a rule that it does not set. A page without
   that rule would jump on every click, with nothing in the component to show
   why. Setting the rule in the reset would change every in-page anchor jump
   in every installing application.
2. **Pass `behavior` at click time from `matchMedia`.** Chosen. The component
   reads `(prefers-reduced-motion: reduce)` when it is clicked and passes
   `instant` or `smooth`. It needs nothing from the page and follows a change
   of the setting without a listener.
3. **Take a scroll container as a prop.** Rejected for now. It would need the
   container's element before the first read, a different show rule for a box
   whose height is not the viewport's, and a test of both paths. The
   component is for pages whose document scrolls, and the README says so.
   A container input can be added later without changing that default.
4. **Move focus away when the button hides.** Rejected. Focus would jump to a
   place the reader did not choose. It also needs a `focusout` handler and a
   target for every case.
5. **Keep the button shown while it has focus.** Chosen. `:focus` gives the
   hidden state the shown values, so a focused button never hides and focus
   never falls to `<body>`.

## Decision

`BackToTopButton` reads `document.documentElement.scrollHeight`,
`window.scrollY` and `window.innerHeight` through `useSyncExternalStore`. Its
`subscribe` adds passive `scroll` and `resize` listeners on `window` and reads
the position at most once per animation frame. The server snapshot is
`false`, so the server renders the button hidden. The button shows when the
page is more than two viewports long and the viewport's bottom edge is past
the start of the last viewport.

The hidden state is `opacity: 0`, `translate: 0 12px` and
`visibility: hidden`. `:focus` sets the shown values over it. Under
`prefers-reduced-motion: reduce` the button does not move and only fades.

A click calls `window.scrollTo({ top: 0, behavior })`, with `behavior` read
from `matchMedia` at that moment. If `focusTargetId` is given, it then focuses
that element with `preventScroll: true`.

## Consequences

- The button works on any page whose document scrolls, with no CSS from the
  page. A page that does set `scroll-behavior` on the root still gets the
  behaviour the button passes, because an explicit `behavior` takes precedence.
- Under `AppShell` the button never shows, because the document there does
  not scroll. That is a documented limit, not a defect, until a container
  input exists.
- Focus moves at the start of the smooth scroll, not at its end. Waiting for
  the end needs the promise `scrollTo` returns, which only some browsers
  return today. `preventScroll` keeps the focus call from scrolling, so the
  order makes no visible difference.
- A mouse click focuses the button in browsers that focus buttons on click.
  Without `focusTargetId` the button then stays shown at the top of the page
  until focus moves on. Passing `focusTargetId` avoids that.
- The position is read on scroll and resize only. A page that grows without
  either event updates the button on the next scroll.

## References

- Issue [#1974](https://github.com/luciocabrera/lcabrera-stack/issues/1974)
- CSSOM View, `ScrollToOptions.behavior`, and HTML, the `focus()` options
