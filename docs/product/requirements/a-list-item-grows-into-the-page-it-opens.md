---
id: a-list-item-grows-into-the-page-it-opens
lines:
  - application
persona: application-developer
state: met
packages:
  - ui
requires: []
issues:
  - 2077
evidence:
  - type: command
    ref: vp run test:ci
  - type: test
    ref: packages/ui/src/design-system/tokens/pageTransition.test.ts
  - type: test
    ref: apps/showcase/e2e/page-transition.spec.ts
  - type: doc
    ref: packages/ui/README.md
---

# A list item grows into the page it opens

## Statement

When my app has a list whose items open a page of their own, I want the picture
someone clicks to grow into the picture on that page while everything else fades,
and to shrink back when they return. I should get that from the package without
writing browser CSS of my own. Someone who asked their device for less motion
should see the new page at once.

## Acceptance

- The opened item moves into its page, and back again through the Back button and
  through a link. The other items and a header both pages have do not move.
  Decided by `page-transition.spec.ts` → "grows the opened item into its page, and
  back".
- With reduced motion, nothing animates. Decided by `pageTransition.test.ts` →
  "multiplies every duration by zero unless motion is allowed" and
  `page-transition.spec.ts` → "changes page with no running animation".
- In a browser without view transitions the page changes at once. Decided by
  `page-transition.spec.ts` → "changes page at once without view transitions".
- A click that opens a new tab names no element. Decided by
  `page-transition.spec.ts` → "names nothing when the item opens in a new tab".
- The app adds no CSS file. Decided by the showcase's `routes/swatches/`, which
  uses `pageTransitionStyles` alone.

## Notes

The `command` pointer was checked against a plant: a `motion` that is 1 under
every preference fails the unit test, and in the browser it leaves the
transition running for its full duration under reduced motion. Giving the header
the shared element's class instead of the still one makes it animate, and the
first browser test fails.
