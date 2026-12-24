---
governs:
  - ui
---

# ADR-173 — A sticky header for a document-scrolled page is a style recipe

**Status:** Accepted

**Date:** 2026-12-24

**Issue:** [#1973](https://github.com/luciocabrera/lcabrera-stack/issues/1973)

## Context

`AppShell` keeps its navigation in view because the navigation sits outside the
shell's scroll area, and the document under the shell does not scroll. A page
outside the shell is different: the document scrolls, and the package had no
header band that stays at the top of the viewport and gets smaller as the reader
scrolls. Each application had to write one.

That band touches elements a component cannot own:

- the document's root element, whose `scroll-padding-block-start` keeps an anchor
  target or a focused element out from under the band;
- the band's parent, which needs `overflow-anchor: none`, or the browser's scroll
  anchoring moves the page each time the band shrinks;
- the application's own title and controls, which have to shrink with the band.

A wrapper component around the band cannot style the parent it is placed in or
the `<html>` element. It cannot wrap the band in an element of its own either,
because a sticky element sticks only inside its parent's box.

`@stylexjs/eslint-plugin`'s `valid-styles` rule rejects `animationRange`,
`animationRangeStart` and `animationRangeEnd` in every spelling, because its
property list predates the CSS property. That includes the latest published
version. The StyleX compiler emits the property, but a style the gate rejects
cannot ship. The rule does accept `animationTimeline`, `timelineScope`,
`viewTimelineName` and `viewTimelineInset`.

## Options considered

1. **A `StickyHeader` component with a compact slot.** It could render the band
   and its rows, but not the parent's `overflow-anchor` or the root's scroll
   padding. An application would still need exported styles for those, and for
   its title and controls. That makes two forms where one would do. Rejected.
2. **Exported style hooks, `stickyHeaderStyles`, one per element.** Each hook
   holds that element's whole behaviour: its stacking, its keyframes, the
   Reduce Motion split and the `@supports` gate. An application puts one hook on
   each element, whatever markup it uses. Chosen.
3. **`scroll(root)` with `animation-range: 0px 120px` on every animated hook.**
   This is the direct way to write the range, but no StyleX key for it passes
   `valid-styles`. Moving the property into an object spread so the rule cannot
   see it would hide the finding without fixing it. Rejected.
4. **A view timeline on a box pinned to the top of the document.** The `root`
   hook gives `<html>` a hidden, absolutely positioned `::before`, 120px tall at
   the top of the document. Its `view-timeline-inset` of `0px 100%` collapses
   the scrollport to its start edge. The timeline therefore runs from scroll 0,
   when the box's top meets that edge, to scroll 120px, when its bottom does.
   `timeline-scope` on `<html>` makes the name visible to the whole page. This is
   the 0–120px range of the root scroller, written with keys the rule accepts.
   Chosen, as the timeline under option 2.

## Decision

`@lcabrera/ui/design-system/tokens/stickyHeader.stylex` exports
`stickyHeaderStyles`:

- `root`, or `rootWithSecondaryRow` for a band with a secondary row, is for
  `<html>`. It sets `scroll-padding-block-start` to the band's full height plus
  `spacing.md`, and it holds the timeline source described in option 4.
  `AppDocument` takes `customStylex` for its `<html>`, so an application using
  it can apply the hook.
- `container` is for the band's parent and sets `overflow-anchor: none`.
- `band` is `position: sticky` at `top: 0` with `zIndex.sticky`. Its background
  and shadow animate from transparent to
  `color-mix(in srgb, backgroundPrimary 86%, transparent)` and a shadow line.
- `row`, `title` and `control` shrink, from `spacing.xxxl` to `spacing.xxl`,
  from `fontSize2xl` to `fontSizeLg`, and from the control's own height to
  `spacing.xl`. `foldOnCompact` takes a `spacing.xxl` secondary row to zero
  height, zero padding, zero opacity and `visibility: hidden`, on a phone only.
- `skipLink` is fixed at `zIndex.tooltip`, above the band.

Every `animation-name` is `none` outside
`@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`.
Inside the gate the band's colours always run. The sizes and the fold run only
under `@media (prefers-reduced-motion: no-preference)`. Each nested condition
sets `animationName: 'none'` explicitly, because a `null` inside a nested
condition does not cancel an outer value.

Without support, the band has the compact background and shadow at its full
size, so text that scrolls under it stays readable.

## Consequences

- An application puts a hook on each of several elements, rather than
  rendering one component. The README and the inventory row list which hook goes
  on which element.
- The recipe owns `html::before`. An application that styles that
  pseudo-element itself conflicts with it.
- The timeline needs `root` on `<html>`. Without it, the named timeline does not
  exist and nothing animates: the band behaves as in a browser without support.
- The scroll padding is sized for the full band, not the compact one. A target
  lands a little lower than it needs to once the band is compact, but never under
  it, whatever the band's state and whether Reduce Motion is on.
- `control` animates from the control's own height. A control without a set
  height jumps to the compact height halfway through the range instead of
  shrinking smoothly. Every `Button` size sets one.
- When `valid-styles` learns `animationRange`, option 3 becomes available, and
  replacing the sentinel with it is a change to this recipe alone.

## References

- [#1973](https://github.com/luciocabrera/lcabrera-stack/issues/1973), the issue.
- [#1952](https://github.com/luciocabrera/lcabrera-stack/issues/1952), after which
  the document under `AppShell` no longer scrolls.
- [ADR-046](ADR-046-public-api-surface-snapshot.md), the API-surface snapshot the
  new subpath is recorded in.
