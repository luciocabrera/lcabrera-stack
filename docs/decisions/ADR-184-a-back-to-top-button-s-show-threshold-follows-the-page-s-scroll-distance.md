---
governs:
  - ui
---

# ADR-184 — A back-to-top button's show threshold follows the page's scroll distance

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

ADR-174 also chose a rule with no step in the total height, because a header
that compacts changes the document's height during the scroll. That reason
still holds.

## Options considered

1. **Keep ADR-174's rule.** Rejected. It hides the button on every page that
   scrolls less than one viewport.
2. **Drop the first condition.** Rejected. A page shorter than two viewports
   would show the button from its first pixel of scroll.
3. **A fixed distance in pixels.** Rejected. The distance a page can scroll is
   measured in viewports, and one pixel count cannot be a quarter of a phone's
   viewport and a quarter of a desktop window's.
4. **`scrollTop > min(viewportHeight, scrollable / 2)`, shown only when the
   page scrolls at least half a viewport.** Rejected. A page a little under one
   and a half viewports tall still never shows the button: a 1298px document in
   a 900px viewport scrolls 398px, under the 450px minimum. And the minimum is a
   step in the total height, so a header that changes the height by a few
   pixels near one and a half viewports switches the button on and off at the
   end of the page.
5. **An optional prop for the distance.** Rejected for now. One default serves
   short, medium and long pages in the tests, and a prop can be added later
   without changing that default.
6. **Clamp half the scroll distance between a quarter of a viewport and one
   viewport.** Chosen.

## Decision

With `scrollable = documentHeight - viewportHeight`:

```text
threshold = min(viewportHeight, max(scrollable / 2, viewportHeight / 4))
shown     = scrollTop > threshold && scrollable - scrollTop < viewportHeight
```

The second condition is ADR-174's. The threshold is half the scroll distance,
no less than a quarter of a viewport and no more than one. A page that scrolls a
quarter of a viewport or less can never pass it, which is the minimum. There is
no separate gate on the total height.

When `scrollable >= 2 × viewportHeight`, which is a document three or more
viewports tall, the threshold is one viewport and the rule is ADR-174's. A test
compares the two at every scroll position of such pages.

## Consequences

- A document three or more viewports tall shows and hides the button exactly
  where it did.
- A document between two and three viewports tall shows it slightly earlier
  than before: from half its scroll instead of past one viewport. That is
  accepted. It never shows in the upper half of the scroll, so the
  near-the-top showing that ADR-174 rejected in its option 6 does not return.
- A document between one and a half and two viewports tall shows it in the
  lower half of its scroll, and one between one and a quarter and one and a
  half viewports tall shows it past a quarter of a viewport.
- The threshold is continuous in the document's height and moves by at most
  half of a height change. At the end of the page the button stays shown
  through a change of a few pixels, whatever the height. The only height at
  which a change can switch it there is the minimum, a page that scrolls
  exactly a quarter of a viewport.
