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
`stickyHeaderStyles` and `stickyHeaderVars`:

- `root`, or `rootWithSecondaryRow` for a band with a secondary row, is for
  `<html>`. It sets `scroll-padding-block-start` to the band's full height plus
  `spacing.md`. `AppDocument` takes `customStylex` for its `<html>`, so an
  application using it can apply the hook.
- `container` is for the band's parent and sets `overflow-anchor: none`.
- `band`, `row`, `title`, `control` and `foldOnCompact` are each an array of
  `compaction.timeline` and the hook's own style, so each runs on
  `scroll(root)` over the first 120px. `timeline` is that style on its own, for
  an element of the application's that should compact with the band.
- `band` is `position: sticky` at `top: 0` with `zIndex.sticky`. Its background
  animates from an opaque `backgroundPrimary` to
  `color-mix(in srgb, backgroundPrimary 86%, transparent)`, and its shadow from
  none to a `borderSecondary`
  line and a soft shadow in `colors.overlay`. Like every shadow in the design
  system, the shadow is black in both themes, and only its alpha changes.
- `row`, `title` and `control` shrink, from `spacing.xxxl` to `spacing.xxl`,
  from `fontSize2xl` to `fontSizeLg`, and from the control's own height to
  `spacing.xl + spacing.xs`, 40px. That is the medium `Button` height and the
  tallest control the compact row holds inside its `spacing.xxs` padding.
  `foldOnCompact` takes a `spacing.xxl` secondary row to zero height, zero
  padding and zero opacity over the range, and makes it `visibility: hidden`
  from the halfway keyframe on.
- `stickyHeaderVars` holds what an application moves to its own breakpoint.
  `foldOnCompact` runs `fold`, which is `foldAnimation` below 768px and `none`
  above. An application sets `fold` on the row under its own media query, and
  the `@supports` gate and the Reduce Motion split still apply. `rootPadding`
  and `rootPaddingWithSecondaryRow` are the two root paddings, so an application
  can count the secondary row only at the widths where the row exists, and
  `secondaryRowHeight` is the row's height.
- `title`, `control` and `bandFocusable` set `scroll-margin-block-start` to
  `calc(-1 * max(rootPadding, rootPaddingWithSecondaryRow))`. `bandFocusable`
  sets nothing else, and is for any other link or button in the band.
- `skipLink` is fixed at `zIndex.tooltip`, above the band.

Every `animation-name` is `none` outside
`@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`.
Inside the gate the band's colours always run. The sizes and the fold run only
under `@media (prefers-reduced-motion: no-preference)`. Each nested condition
sets `animationName: 'none'` explicitly, because a `null` inside a nested
condition does not cancel an outer value.

Without support, the band has the compact background and shadow at its full
size, so text that scrolls under it stays readable.

`timeline` sets no `animation-name`, because the application names its own
animation, so the gate on `animation-name` does not reach that element. Outside
the gate a browser drops `animation-timeline` and `animation-range` as unknown,
and `animation-duration: auto` falls back to `0s`. A fill mode of `both` would
then hold the animation's end state from the first paint, and the element would
stay compact for good. So `compaction.timeline` sets `animation-duration` and
`animation-fill-mode` only inside the gate, and outside it leaves both at their
initial values, `0s` and `none`. The animation then applies nothing, and the
element keeps its own styles, which are its start state. The other option was
to export the `@supports` condition and have the application gate its own
`animation-name` with it. That costs every application a nested condition on
each element and leaves the hook wrong for any application that skips it, so the
hook carries the gate instead.

The band starts opaque, not transparent. A transparent start leaves the band
mostly see-through over the first stretch of scroll, and on a phone the page's
heading reads through the folding row. The issue asks only for the end state,
and nothing in the package draws a hero for a transparent band to sit on. So no
transparent-start hook ships. If an application needs one, it can be added later as a separate
hook, without changing the default.

A breakpoint cannot reach StyleX at runtime, and a `stylex.keyframes` name
cannot be imported into another module's `stylex.create`. So the pieces an
application needs are variables: StyleX resolves a `defineVars` group across
modules, and a variable can hold a keyframes name.

The root's scroll padding applies to focus as well as to anchor jumps. An
element in the band sits inside the padded strip at the top of the viewport, so
Chromium treats it as out of view and scrolls the page back, by up to the
padding, each time a keyboard user tabs into the band. A negative scroll margin
at least as large as the padding moves the element's scroll box below the strip,
so the element counts as in view and the page stays put. A margin smaller than
the padding in effect still lets the page jump, which happens when an
application raises the padding at some width or under Reduce Motion. So the
margin is not a fixed length: it is the larger of the same two variables the
padding reads, and it grows with whichever one the application raises.

Scroll margin belongs to the element being scrolled into view, so it has to be
on each focusable element in the band. A StyleX style sets properties only on
the element that carries it, even under `stylex.when`, so the band hook cannot
set one on its links. The one mechanism that needs no hook per
element drops the root padding while the band holds focus, with
`html:has(<band> :focus)`. It stops the jump too, but for as long as focus stays
in the band the page has no padding at all: a script that scrolls a target into
view while a band button is focused puts the target under the band. The scroll
margin exempts only the focused element and leaves the padding in place for
everything else, so the margin goes on the hooks that already sit on band
elements, `title` and `control`, plus `bandFocusable` for the rest.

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
- An application that changes the fold's breakpoint sets one variable on the
  row and leaves `foldOnCompact` as it is. One that changes the row's height at
  some width restates `secondaryRowHeight` as the default, because its style
  replaces the whole `height`.
- `visibility` does not interpolate: between a `visible` and a `hidden`
  keyframe it stays `visible`. With `hidden` only at the end, the row was
  clipped and faded to nothing while its links still took focus. So the fold
  sets `hidden` at 50% as well. Until that point the row is at least half its
  height and half opaque, and a link can still take focus there. That is the
  cost of keeping the fold visible: a flip at the first percent would hide the
  row as soon as the page moves, instead of folding it.
- The scroll padding is sized for the full band, not the compact one. A target
  lands a little lower than it needs to once the band is compact, but never under
  it, whatever the band's state and whether Reduce Motion is on.
- An application puts `bandFocusable` on each focusable element in the band
  that takes no other hook, such as the links in a `foldOnCompact` row or a home
  link inside the heading. An element without a hook still scrolls the page when
  it takes focus.
- An application raises the root padding through `rootPadding` and
  `rootPaddingWithSecondaryRow`, not by writing a length into
  `scroll-padding-block-start`, or the margin stays short of it. The margin can
  be larger than the padding in effect, for a band with no secondary row, and
  that costs nothing: the element still counts as in view.
- `control` animates from the control's own height. A control without a set
  height jumps to the compact height halfway through the range instead of
  shrinking smoothly. Every `Button` size sets one.

## References

- [#1973](https://github.com/luciocabrera/lcabrera-stack/issues/1973), the issue.
- [#1952](https://github.com/luciocabrera/lcabrera-stack/issues/1952), after which
  the document under `AppShell` no longer scrolls.
- [ADR-046](ADR-046-public-api-surface-snapshot.md), the API-surface snapshot the
  new subpath is recorded in.
