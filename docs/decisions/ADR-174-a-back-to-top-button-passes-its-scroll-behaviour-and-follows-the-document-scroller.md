---
governs:
  - ui
---

# ADR-174 — A back-to-top button passes its own scroll behaviour, follows the document's scroller, and stays shown while focused

**Status:** Accepted

**Amended by:** [ADR-184](ADR-184-a-back-to-top-button-shows-from-halfway-down-a-page-shorter-than-three-viewports.md) — the show rule in the Decision below now scales its first condition to the distance a page can scroll. Everything else here stands, and the body below keeps its original reasoning.

## Context

`BackToTopButton` scrolls a page to the top and shows only near the end of a
long page. Four choices shape it, and each has an alternative that looks just
as reasonable.

A smooth scroll that respects Reduce Motion can come from two places. The
component can pass `behavior` to `scrollTo`, or it can call `scrollTo({ top: 0 })`
and leave the choice to a `scroll-behavior` on the root element. The package's
CSS reset sets no `scroll-behavior` on the root.

The scroller can be the document, or a box that scrolls inside it. `AppShell`
scrolls its routed content inside `AppDotted`, so a button that reads `window`
never sees that box move.

"Near the end" needs a rule that holds on pages of every length, including a
page whose height changes while it scrolls, as it does under a header that
compacts.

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
6. **Show in the last viewport of a page more than two viewports long.**
   Rejected. On a page between two and three viewports long the last viewport
   begins inside the first, so the button showed near the top. And next to a
   header that compacts as the page scrolls, the document's height crosses the
   two-viewport threshold during the scroll, so the button showed and hid
   again within the first few hundred pixels.
7. **Show past the first viewport, once the end is less than a viewport
   away.** Chosen. It has no threshold on the total height, so a height change
   during a scroll moves the point where the button shows rather than
   switching the rule on and off.

## Decision

`BackToTopButton` reads `document.documentElement.scrollHeight`,
`window.scrollY` and `window.innerHeight` through `useSyncExternalStore`. Its
`subscribe` adds passive `scroll` and `resize` listeners on `window` and reads
the position at most once per animation frame. The server snapshot is
`false`, so the server renders the button hidden. The button shows when
`scrollTop > viewportHeight` and
`documentHeight - scrollTop - viewportHeight < viewportHeight`: the page is
scrolled past its first viewport, and its end is less than one viewport below
the bottom of the viewport. On a page three or more viewports long that is the
same as "the viewport has reached the last viewport". On a shorter page the
first condition keeps the button out of the first viewport.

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
- `customStylex` is applied after the shown and hidden states. A caller that
  sets `opacity`, `translate` or `visibility` there replaces the states
  themselves, which is the cost of letting it restyle the circle freely.
- The position is read on scroll and resize only. A page that grows without
  either event updates the button on the next scroll.

## References

- Issue [#1974](https://github.com/luciocabrera/lcabrera-stack/issues/1974)
- CSSOM View, `ScrollToOptions.behavior`, and HTML, the `focus()` options
