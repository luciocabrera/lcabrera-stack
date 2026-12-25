---
governs:
  - ui
---

# ADR-185 — A scroll progress line is CSS scroll-driven and follows a named timeline

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#2058](https://github.com/luciocabrera/lcabrera-stack/issues/2058)

**Relates to:** [ADR-173](ADR-173-a-sticky-header-for-a-document-scrolled-page-is-a-style-recipe.md),
[ADR-183](ADR-183-a-sticky-header-band-variable-stays-unset-until-a-theme-sets-it.md)

## Context

A thin line at the top of the window that fills as the page scrolls is a
common companion to `BackToTopButton`. Every application that wants one writes
the same scroll-driven CSS, the same `@supports` and Reduce Motion gates, and
the same layering above the sticky header recipe.

Two shapes of progress are asked for. One follows the document's whole scroll.
The other follows one element, such as an article followed by comments, and is
full when that element's end reaches the bottom of the window. The line usually
sits in the page shell, and the element in a component of its own, so neither
can hold a reference to the other.

Scroll-driven animations are Baseline since 2026-10. The line is decorative, so
a browser without them can show nothing.

These facts narrowed the design:

- In Chromium, a view timeline on the root scroller is active even when the root cannot
  scroll. An element whose end is already above the bottom of the window then
  puts the fill past its end, and the line shows full on a page that does not
  scroll. A `scroll(root)` timeline is inactive there, and an animation on an
  inactive timeline has no effect.
- A named timeline is visible to the declaring element and its descendants.
  `timeline-scope` on a shared ancestor makes it visible to a sibling subtree.
- `contain 0%` of a view timeline is the moment the element's start reaches the
  top of the window, for an element taller than the window. `entry-crossing
  100%` is the moment its end reaches the bottom, for an element of any height.
- `@stylexjs/valid-styles` reports `animationRange` as an unknown key. Case
  FP-0010, opened on this line's `animationRange`, ended `fixed`, and the fix
  it named was a suppression marker, which the panel contract does not allow
  for that outcome.

## Decision

`ScrollProgress` renders one empty `<div aria-hidden="true">`, fixed to the
top of the viewport across its width, with `pointer-events: none` and
`z-index: calc(zIndex.sticky + 1)`. It animates `scale` from `0 1` to `1 1` on
a linear, `auto`-duration animation with `fill-mode: both`, and its own
`scale` is `0 1`, so the line is empty wherever its timeline is inactive.
`transform-origin` is `left`, and `right` under `:dir(rtl)`.

`follows` takes `'page'` or `'element'` and defaults to `'page'`:

- `'page'` runs the fill on `scroll(root)`.
- `'element'` runs it on the view timeline named `--lcabrera-ui-scroll-progress`.
  Its keyframes put `scale: 0 1` at `contain 0%` and `scale: 1 1` at
  `entry-crossing 100%` and at `to`, so the range lives in the keyframe
  selectors and no `animation-range` is set. A second animation, `reveal`, runs
  on `scroll(root)` and sets `visibility: visible` from start to end over a
  `visibility: hidden` base. On a page that cannot scroll `reveal` has no
  effect, and the line stays hidden.

`scrollProgressStyles.followed` sets `view-timeline-name` to that name on the
element the line follows, and `scrollProgressStyles.scope` sets
`timeline-scope` to it on an ancestor of both. The name is written once, in
`ScrollProgress.stylex.ts`, which holds the line's styles and the two marks.

The line is `display: none` unless both `stickyHeaderConditions.scrollDriven`
and `stickyHeaderConditions.motionAllowed` hold. It keys on those constants
rather than on conditions of its own.

`scrollProgressVars` in `design-system/tokens/scrollProgress.stylex.ts` holds
`color` and `thickness`, unset until a theme sets them, and the line reads them
as `var(--variable, brandSecondary)` and `var(--variable, 3px)`, as ADR-183 sets
out for `stickyHeaderBandVars`. `customStylex` is applied last.

## Consequences

- The line shows and hides under the same conditions as the sticky header
  recipe's animations. A change to either condition reaches both.
- One name serves every line on a page. Two marked elements under one scope
  leave the line with no timeline, so it stays empty. A page that needs two
  lines at once cannot have them.
- An element whose end is within the first window of a scrollable page puts the
  line at full from the start.
- Named-range keyframe selectors belong to the same specification as
  `animation-range`, but the `@supports` condition tests `animation-range`, not
  the selectors. The behaviour was measured in Chromium only. A browser that
  passes the condition and drops those two keyframes would keep `to` and fill
  over the element's whole `cover` range instead.
- `customStylex` can set `scale`, `visibility` or an `animation-*` property,
  and doing so breaks the fill. The README says to keep it to the line's look.
- A theme on `scrollProgressVars` works on the line itself or on any ancestor,
  because no other value is computed from the variables.

## Alternatives considered

- **`animation-range: contain 0% entry-crossing 100%`.** It states the same
  range on the line. The lint rule reports the key, and FP-0010 did not dismiss
  it, so the range moved into the keyframe selectors.
- **`animation-range: contain`.** For an element shorter than the window,
  `contain` ends when the element's start reaches the top. The line would be
  full later than the element's end reaching the bottom.
- **A prop holding a ref or an id of the followed element.** It needs a script
  to read the element, and it couples the two components. A named timeline does
  neither.
- **A script fallback for browsers without scroll-driven animations.** The line
  is decorative, and a fallback adds a scroll listener to every page that
  renders it.
- **Conditions of its own.** The text would be written twice, and the line could
  show where the header recipe animates nothing.

## References

- [#2058](https://github.com/luciocabrera/lcabrera-stack/issues/2058), the issue.
- [ADR-173](ADR-173-a-sticky-header-for-a-document-scrolled-page-is-a-style-recipe.md),
  the recipe whose conditions and `zIndex.sticky` the line uses.
- [ADR-183](ADR-183-a-sticky-header-band-variable-stays-unset-until-a-theme-sets-it.md),
  unset theme variables.
- False-positive case FP-0010, on `animationRange`.
