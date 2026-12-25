---
governs:
  - ui
---

# ADR-184 — A back-to-top button shows from halfway down a page shorter than three viewports

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#2057](https://github.com/luciocabrera/lcabrera-stack/issues/2057)

**Amends:** [ADR-174](ADR-174-a-back-to-top-button-passes-its-scroll-behaviour-and-follows-the-document-scroller.md) — its show rule. The scroll behaviour, the document scroller, the focus behaviour and the per-frame read all stand.

## Context

ADR-174 shows `BackToTopButton` when `scrollTop > viewportHeight` and the end
of the page is less than one viewport below the bottom of the viewport. The
first condition needs a scroll of more than one viewport, so a document up to
two viewports tall never shows the button, even at its end. A page one and a
half viewports tall scrolls half a viewport, and a reader at its end has no way
back up, while a longer page in the same layout offers one.

The second condition still holds on every page: the button belongs near the
end. On a page shorter than two viewports the whole scroll is inside the last
viewport, so the second condition alone would show the button at the top.

## Options considered

1. **Keep ADR-174's rule.** Rejected. It hides the button on every page that
   scrolls less than one viewport.
2. **Drop the first condition.** Rejected. A page shorter than two viewports
   would show the button from its first pixel of scroll.
3. **A fixed distance in pixels.** Rejected. The distance a page can scroll is
   measured in viewports, and one pixel count cannot be half of a phone's
   viewport and half of a desktop window's.
4. **An optional prop for the distance.** Rejected for now. One default serves
   short, medium and long pages in the tests, and a prop can be added later
   without changing that default.
5. **Scale the first condition to the scroll distance.** Chosen.

## Decision

With `scrollable = documentHeight - viewportHeight`, the button shows when all
three hold:

- `scrollable >= viewportHeight / 2`: the page scrolls at least half a
  viewport;
- `scrollTop > min(viewportHeight, scrollable / 2)`: the page is scrolled past
  one viewport, or past half its scroll when that is less;
- `scrollable - scrollTop < viewportHeight`: its end is less than one viewport
  below the bottom of the viewport, as in ADR-174.

When `scrollable >= 2 × viewportHeight` the minimum is one viewport and the
first condition always holds, so the rule is ADR-174's. A test compares the two
at every scroll position of such pages.

## Consequences

- A page three or more viewports tall shows and hides the button exactly where
  it did.
- A page one and a half to three viewports tall shows it in the lower half of
  its scroll. A page between two and three viewports tall therefore shows it
  earlier than before, but never in the upper half of its scroll, so the
  near-the-top showing that ADR-174 rejected in its option 6 does not return.
- A page that scrolls less than half a viewport never shows it. Going back up
  from the end of such a page is a short scroll.
- The rule now has a threshold on the total height, which ADR-174's option 7
  avoided. A document that crosses one and a half viewports during a scroll
  switches the button on or off. Showing needs a scroll of more than a quarter
  viewport at that height, past where a header usually compacts. A height
  change anywhere else moves the point where the button shows, as before.
