---
id: a-long-page-shows-where-i-am-and-takes-me-back-up
lines:
  - application
persona: application-developer
state: met
packages:
  - ui
requires: []
issues:
  - 2091
evidence:
  - type: command
    ref: vp run test:ci
  - type: test
    ref: packages/ui/src/components/AppDocument/AppDocument.component.test.tsx
  - type: test
    ref: packages/ui/src/components/ScrollProgress/ScrollProgress.test.tsx
  - type: test
    ref: packages/ui/src/components/BackToTopButton/BackToTopButton.test.tsx
  - type: test
    ref: packages/ui/src/design-system/tokens/stickyHeader.test.ts
  - type: doc
    ref: packages/ui/README.md
---

# A long page shows where I am and takes me back up

## Statement

When I build a long page, such as an article, I want its header to stay in reach
and get out of the way, a line at the top to show how much is left, and a button
at the end that takes the reader back up. I should be able to put all three on
one page from the package, without working out how they fit together. Someone who
asked their device for less motion should lose the moving parts and nothing else.

## Acceptance

- The styles the parts need on `<html>` work together. Decided by
  `AppDocument.component.test.tsx` → "keeps every style of the recipes a reading
  page puts on the html element".
- The line follows the page, or one element of it. Decided by
  `ScrollProgress.test.tsx` → "follows the element that carries
  scrollProgressStyles.followed, through a scrollProgressStyles.scope ancestor".
- The button shows near the end of a long page and hides again above it. Decided
  by `BackToTopButton.test.tsx` → "shows in the last viewport of a longer page and
  hides again above it".
- The button hands focus back to the top. Decided by `BackToTopButton.test.tsx` →
  "moves focus to the focus target without a second scroll".
- The header stays at the top and compacts. Decided by `stickyHeader.test.ts` →
  "sticks the band to the top, below the skip link" and "compacts the row from the
  full to the compact height".
- The whole page is written out once. Decided by the README section "A reading
  page: header, progress line and back-to-top button".

## Notes

The `command` pointer was checked against a plant: a scroll padding added to
`scrollProgressStyles.scope`, which replaces the header's, fails the first test.
