---
id: my-app-frame-skips-to-content-and-holds-my-own
lines:
  - application
persona: application-developer
state: met
packages:
  - ui
requires: []
issues:
  - 1919
evidence:
  - type: command
    ref: vp run test:ci
  - type: test
    ref: packages/ui/src/components/AppShell/AppShell.component.test.tsx
  - type: test
    ref: packages/ui/src/components/AppNavigation/NavigationFooter/NavigationFooter.test.tsx
  - type: test
    ref: packages/ui/src/components/RootComponent/RootComponent.component.test.tsx
  - type: doc
    ref: packages/ui/README.md
---

# My app's frame lets a keyboard reader past the navigation, and holds my own content

## Statement

When I use the frame the package gives my app, someone using only the keyboard
should be able to skip the navigation and reach the page on the first key press,
in the reader's language, without me adding anything. I also want to put my own
content in that frame: a notice above the page, something below it, and a line
at the foot of the navigation. I should not need an extra layout route for that,
and leaving a place empty should change nothing.

## Acceptance

- The first tab stop is a skip link, and activating it moves focus to the page's
  main landmark. Decided by `AppShell.component.test.tsx` → "makes the skip link
  the first tab stop, ahead of the navigation" and "moves focus to main when the
  skip link is activated".
- The skip link's text comes from `translations`. Decided by
  `AppShell.component.test.tsx` → "reads the skip link text from the
  translations".
- Content passed as `beforeContent` and `afterContent` renders on either side of
  the main landmark and outside it, and an empty slot renders nothing. Decided by
  `AppShell.component.test.tsx` → "renders the before and after slots on either
  side of main, outside it" and "renders nothing beside main when the slots are
  empty".
- Content passed as `navigationFooter` renders after the navigation footer's
  controls, and on its own when there are none. Decided by
  `NavigationFooter.test.tsx` → "renders the app content after the controls" and
  "renders a footer for the app content alone when it has no controls".
- `RootComponent` takes all three. Decided by `RootComponent.component.test.tsx`
  → "hands the content slots to the shell configuration".

## Notes

The `command` pointer was checked against two plants. Restoring the shell from
before the skip link fails the first-tab-stop, focus, translation and slot
tests. Dropping the `navigationFooter` render from `NavigationFooter` fails both
of its slot tests.
