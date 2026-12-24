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

## Options considered

1. **A `StickyHeader` component with a compact slot.** It could render the band
   and its rows, but not the parent's `overflow-anchor` or the root's scroll
   padding. An application would still need exported styles for those, and for
   its title and controls. That makes two forms where one would do. Rejected.
2. **Exported style hooks, `stickyHeaderStyles`, one per element.** Each hook
   holds that element's whole behaviour: its stacking, its keyframes, the
   Reduce Motion split and the `@supports` gate. An application puts one hook on
   each element, whatever markup it uses. Chosen.
3. **The root scroll timeline with an animation range.** Every animated hook runs
   on `scroll(root)` over `animation-range: 0px 120px`. The range is a property of
   each animated element, so one style, `compaction.timeline`, holds it with the
   other timeline properties, and each animated hook is that style composed with
   the hook's own. Chosen, as the timeline under option 2.
4. **A view timeline on a hidden box pinned to the top of the document.** The
   `<html>` hook gave the element an absolutely positioned `::before`, 120px
   tall, with `view-timeline-inset: 0px 100%`, and `timeline-scope` made its
   timeline visible to the page. It reaches the same 0–120px range, but the
   recipe owned `html::before`, which an application may style itself, and
   nothing animated unless the `<html>` hook was applied. This was the first
   version of the recipe, written only because of the lint finding below.
   Superseded by option 3.

`@stylexjs/eslint-plugin`'s `valid-styles` rule reports `animationRange`, and
its longhands, as a key StyleX does not allow, though `animation-range` is valid
CSS and the StyleX compiler emits it. The finding on `compaction.timeline` went
to the false-positive panel as case
[FP-0009](../agents/adjudications/FP-0009.json). No fix the panel gave could be
applied, and the repository owner ruled it a false positive
([ruling](https://github.com/luciocabrera/lcabrera-stack/pull/1988#issuecomment-8042190361)),
so the line carries the marker that names the case. Option 3 puts the property
on one line the rule sees, rather than in a spread, where the rule would not see
it and the finding would be hidden instead of ruled.

## Decision

`@lcabrera/ui/design-system/tokens/stickyHeader.stylex` exports
`stickyHeaderStyles`:

- `root`, or `rootWithSecondaryRow` for a band with a secondary row, is for
  `<html>`. It sets `scroll-padding-block-start` to the band's full height plus
  `spacing.md`. `AppDocument` takes `customStylex` for its `<html>`, so an
  application using it can apply the hook.
- `container` is for the band's parent and sets `overflow-anchor: none`.
- `band`, `row`, `title`, `control` and `foldOnCompact` are each an array of
  `compaction.timeline` and the hook's own style, so each runs on
  `scroll(root)` over the first 120px.
- `band` is `position: sticky` at `top: 0` with `zIndex.sticky`. Its background
  and shadow animate from transparent to
  `color-mix(in srgb, backgroundPrimary 86%, transparent)`, a `borderSecondary`
  line and a soft shadow in `colors.overlay`. Like every shadow in the design
  system, the shadow is black in both themes, and only its alpha changes.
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
- An animated hook is an array of two compiled styles, not one. `stylex.props`
  takes it as it takes any style, and it nests inside an application's own
  array.
- The `valid-styles` marker expires with its list entry in
  `docs/agents/false-positives.json`, and any edit to the flagged line voids it.
  If the plugin learns `animationRange` first, the marker goes.
- The scroll padding is sized for the full band, not the compact one. A target
  lands a little lower than it needs to once the band is compact, but never under
  it, whatever the band's state and whether Reduce Motion is on.
- `control` animates from the control's own height. A control without a set
  height jumps to the compact height halfway through the range instead of
  shrinking smoothly. Every `Button` size sets one.

## References

- [#1973](https://github.com/luciocabrera/lcabrera-stack/issues/1973), the issue.
- [#1952](https://github.com/luciocabrera/lcabrera-stack/issues/1952), after which
  the document under `AppShell` no longer scrolls.
- [ADR-046](ADR-046-public-api-surface-snapshot.md), the API-surface snapshot the
  new subpath is recorded in.
